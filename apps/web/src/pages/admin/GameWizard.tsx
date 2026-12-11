import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { COUNTDOWN_MS, GameDetails, hasCountdownStarted } from "@rp/shared";
import { z } from "zod";
import {
  Link,
  Navigate,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  createBankItem,
  createGame,
  DEFAULT_QUESTIONS,
  getClub,
  getGame,
  MAX_QUESTIONS,
  publishGame,
  saveQuestions,
  updateGame,
} from "../../api/admin";
import type {
  AdminGame,
  AdminQuestion,
  Club,
  QuestionDraft,
} from "../../api/admin";
import { AiDraftModal } from "../../components/AiDraftModal";
import { BankPickerModal } from "../../components/BankPickerModal";
import { QuestionModal } from "../../components/QuestionModal";
import { describeAdminError } from "../../lib/adminErrors";
import {
  defaultStart,
  fromLocalInput,
  toLocalInput,
} from "../../lib/datetime";

type Step = 1 | 2;

/** The part of a question the server stores (origin stays on the client). */
function toSaved(q: QuestionDraft) {
  return {
    text: q.text,
    options: q.options,
    correctOption: q.correctOption,
    bankId: q.bankId ?? null,
  };
}

function toDraft(q: AdminQuestion): QuestionDraft {
  return {
    text: q.text,
    options: q.options,
    correctOption: q.correctOption,
    bankId: q.bankId,
  };
}

const STEPS = ["Game", "Questions"];

/**
 * Two-step game creation wizard.
 *   1. Game: title, teams, stadium and how it starts (at a set time or by hand).
 *      After step 1 the game is saved as a draft (you can close the tab and
 *      come back from the games list).
 *   2. Questions: add on the left (own, AI, from the bank), an editable list on the right.
 *      Saving publishes the game and goes back to the games list.
 */
export default function GameWizard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [club, setClub] = useState<Club | null>(null);
  const [game, setGame] = useState<AdminGame | null>(null);
  const [questions, setQuestions] = useState<QuestionDraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [step, setStep] = useState<Step>(params.get("step") === "2" ? 2 : 1);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [loadedClub, loaded] = await Promise.all([
          getClub(),
          id ? getGame(id) : Promise.resolve(null),
        ]);
        if (cancelled) return;
        setClub(loadedClub);
        if (loaded) {
          setGame(loaded.game);
          setQuestions(loaded.questions.map(toDraft));
        }
      } catch (err) {
        if (!cancelled) setLoadError(describeAdminError(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <p>Loading…</p>;
  if (loadError || !club) return <p role="alert">{loadError}</p>;

  // Drafts, and published games whose countdown has not begun, can be edited (same rule
  // as the server); anything else opens as the game page.
  if (
    game &&
    game.status !== "draft" &&
    (game.status !== "lobby" || hasCountdownStarted(game.startsAt, now))
  ) {
    return <Navigate to={`/admin/games/${game.id}`} replace />;
  }

  // Step 2 is impossible without a saved game.
  const current: Step = !game ? 1 : step;

  return (
    <div>
      <h1>{!game ? "New game" : game.status === "draft" ? "Set up game" : "Edit game"}</h1>
      <ol className="stepper">
        {STEPS.map((label, i) => (
          <li
            key={label}
            className={
              i + 1 === current ? "current" : i + 1 < current ? "done" : ""
            }
          >
            {i + 1}. {label}
          </li>
        ))}
      </ol>

      {current === 1 && (
        <DetailsStep
          club={club}
          game={game}
          onSaved={(saved) => {
            // The same component instance serves /new and /:id/edit, so the
            // initial `step` from the URL is not re-read: set it explicitly.
            setStep(2);
            if (!game) {
              navigate(`/admin/games/${saved.id}/edit`, { replace: true });
            } else {
              setGame(saved);
            }
          }}
        />
      )}

      {current === 2 && game && (
        <QuestionsStep
          game={game}
          questions={questions}
          setQuestions={setQuestions}
          onBack={() => setStep(1)}
          onSaved={() => navigate("/admin/games")}
        />
      )}
    </div>
  );
}

/* ───────── step 1: details ───────── */

const DetailsFields = GameDetails.extend({
  start: z.enum(["time", "manual"]),
  date: z.string(),
  time: z.string(),
}).refine((v) => v.start === "manual" || (v.date !== "" && v.time !== ""), {
  message: "Pick a start date and time.",
  path: ["date"],
});
type DetailsInput = z.input<typeof DetailsFields>;
type DetailsValues = z.output<typeof DetailsFields>;

function DetailsStep({
  club,
  game,
  onSaved,
}: {
  club: Club;
  game: AdminGame | null;
  onSaved: (game: AdminGame) => void;
}) {
  // The form holds when the countdown starts; the game itself starts COUNTDOWN_MS later.
  // A saved draft without a start time was set up to start by hand.
  const initial = toLocalInput(
    game?.startsAt != null ? game.startsAt - COUNTDOWN_MS : defaultStart(),
  );
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<DetailsInput, unknown, DetailsValues>({
    resolver: zodResolver(DetailsFields),
    // Home team and stadium come from the club, but can be changed.
    defaultValues: {
      title: game?.title ?? "",
      homeTeam: game?.homeTeam ?? club.name,
      opponent: game?.opponent ?? "",
      stadium: game?.stadium ?? club.stadium,
      start: game && game.startsAt === null ? "manual" : "time",
      date: initial.slice(0, 10),
      time: initial.slice(11),
    },
  });
  const [serverError, setServerError] = useState<string | null>(null);

  const manual = useWatch({ control, name: "start" }) === "manual";

  const onSubmit = handleSubmit(async ({ start, date, time, ...rest }) => {
    setServerError(null);
    try {
      const fields = {
        ...rest,
        stadium: rest.stadium ?? "",
        startsAt:
          start === "manual"
            ? null
            : fromLocalInput(`${date}T${time}`) + COUNTDOWN_MS,
      };
      onSaved(
        game ? await updateGame(game.id, fields) : await createGame(fields),
      );
    } catch (err) {
      setServerError(describeAdminError(err));
    }
  });

  const fieldError =
    errors.title?.message ??
    errors.homeTeam?.message ??
    errors.opponent?.message ??
    errors.stadium?.message ??
    errors.date?.message;

  return (
    <form className="form wizard-form" onSubmit={onSubmit} noValidate>
      <label>
        Game title
        <input {...register("title")} maxLength={80} />
      </label>
      <label>
        Home team
        <input {...register("homeTeam")} maxLength={60} />
      </label>
      <label>
        Opponent
        <input {...register("opponent")} maxLength={60} />
      </label>
      <label>
        Stadium
        <input {...register("stadium")} maxLength={80} />
      </label>
      <fieldset>
        <legend>Start</legend>
        <label>
          <input type="radio" value="time" {...register("start")} />
          At a set time
        </label>
        <label>
          <input type="radio" value="manual" {...register("start")} />
          Manually
        </label>
      </fieldset>
      {manual ? (
        <p className="muted">
          You press “Start countdown” on the game page on game night. The
          3-minute countdown starts when you do.
        </p>
      ) : (
        <>
          <label>
            Date
            <input type="date" {...register("date")} />
          </label>
          <label>
            Countdown starts at
            <input type="time" {...register("time")} />
          </label>
          <p className="muted">
            The 3-minute countdown starts on the big screen at the time you pick.
          </p>
        </>
      )}

      {(fieldError ?? serverError) && (
        <p role="alert">{fieldError ?? serverError}</p>
      )}
      <div className="modal-actions">
        <Link className="btn" to="/admin/games">
          Cancel
        </Link>
        <button className="btn primary" disabled={isSubmitting}>
          Next: questions
        </button>
      </div>
    </form>
  );
}

/* ───────── step 2: questions ───────── */

type ModalState =
  | { kind: "edit"; index: number | null }
  | { kind: "bank-save"; index: number }
  | { kind: "bank-pick" }
  | { kind: "ai" }
  | null;

function QuestionsStep({
  game,
  questions,
  setQuestions,
  onBack,
  onSaved,
}: {
  game: AdminGame;
  questions: QuestionDraft[];
  setQuestions: (questions: QuestionDraft[]) => void;
  onBack: () => void;
  onSaved: () => void;
}) {
  const [modal, setModal] = useState<ModalState>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draftState, setDraftState] = useState<"saving" | "saved" | "error" | null>(
    null,
  );
  // A published game is edited in one go and saved with the button: its PIN is already out.
  const isDraft = game.status === "draft";
  // What the server already has, so loading a draft does not trigger a save.
  const savedRef = useRef(JSON.stringify(questions.map(toSaved)));

  // Autosave the draft one second after the last change (debounce): typing or
  // adding several questions in a row sends one request, not one per change.
  useEffect(() => {
    if (!isDraft) return;
    const body = JSON.stringify(questions.map(toSaved));
    if (body === savedRef.current) return;

    const timer = setTimeout(() => {
      setDraftState("saving");
      saveQuestions(game.id, questions)
        .then(() => {
          savedRef.current = body;
          setDraftState("saved");
        })
        .catch(() => setDraftState("error"));
    }, 1000);
    return () => clearTimeout(timer);
  }, [questions, game.id, isDraft]);

  const emptySlots = Math.max(0, DEFAULT_QUESTIONS - questions.length);
  const full = questions.length >= MAX_QUESTIONS;

  function replaceAt(index: number, question: QuestionDraft) {
    setQuestions(questions.map((q, i) => (i === index ? question : q)));
  }

  async function save() {
    setBusy(true);
    setError(null);
    try {
      await saveQuestions(game.id, questions);
      if (isDraft) await publishGame(game.id);
      onSaved();
    } catch (err) {
      setError(describeAdminError(err));
      setBusy(false);
    }
  }

  const editing =
    modal?.kind === "edit" && modal.index !== null
      ? questions[modal.index]
      : undefined;
  const savingToBank = modal?.kind === "bank-save" ? questions[modal.index] : null;

  return (
    <div className="split">
      <aside className="split-left">
        <h2>Add questions</h2>
        <button
          className="btn"
          disabled={full}
          onClick={() => setModal({ kind: "edit", index: null })}
        >
          Write your own
        </button>
        <button
          className="btn"
          disabled={full}
          onClick={() => setModal({ kind: "ai" })}
        >
          Draft with AI
        </button>
        <button
          className="btn"
          disabled={full}
          onClick={() => setModal({ kind: "bank-pick" })}
        >
          Pick from the bank
        </button>
      </aside>

      <section className="split-right">
        <h2>
          Questions ({questions.length}/{DEFAULT_QUESTIONS})
        </h2>
        <ol className="question-list">
          {questions.map((q, i) => (
            <li key={i}>
              <div>
                <strong>{q.text}</strong>
                <div className="muted">
                  Answer: {q.options[q.correctOption]}
                  {q.bankId ? " · from the bank" : ""}
                </div>
              </div>
              <div className="row-actions">
                <button
                  className="btn"
                  onClick={() => setModal({ kind: "edit", index: i })}
                >
                  Edit
                </button>
                <button
                  className="btn"
                  onClick={() => setModal({ kind: "bank-save", index: i })}
                >
                  Add to bank
                </button>
              </div>
            </li>
          ))}
          {Array.from({ length: emptySlots }, (_, i) => (
            <li key={`empty-${i}`} className="empty-slot">
              Empty slot
            </li>
          ))}
        </ol>

        {error && <p role="alert">{error}</p>}
        {draftState && (
          <p className="muted">
            {draftState === "saving" && "Saving draft…"}
            {draftState === "saved" && "Draft saved."}
            {draftState === "error" && "Could not save the draft. Check the connection."}
          </p>
        )}
        <div className="modal-actions">
          <button className="btn" onClick={onBack} disabled={busy}>
            Back
          </button>
          <button
            className="btn primary"
            disabled={busy || questions.length === 0}
            onClick={() => void save()}
          >
            Save
          </button>
        </div>
      </section>

      {modal?.kind === "edit" && (
        <QuestionModal
          title={modal.index === null ? "New question" : "Edit question"}
          initial={editing}
          onClose={() => setModal(null)}
          onSave={(question) => {
            if (modal.index === null) {
              setQuestions([...questions, { ...question, origin: "manual" }]);
            } else {
              replaceAt(modal.index, question);
            }
            setModal(null);
          }}
          onDelete={
            modal.index === null
              ? undefined
              : () => {
                  setQuestions(questions.filter((_, i) => i !== modal.index));
                  setModal(null);
                }
          }
        />
      )}

      {modal?.kind === "bank-save" && savingToBank && (
        <QuestionModal
          title="Add to the question bank"
          initial={savingToBank}
          topic="club"
          onClose={() => setModal(null)}
          onSave={async (question, topic) => {
            await createBankItem({
              topic,
              text: question.text,
              options: question.options,
              correctOption: question.correctOption,
              origin: savingToBank.origin === "ai" ? "ai" : "saved_from_game",
            });
            setModal(null);
          }}
        />
      )}

      {modal?.kind === "ai" && (
        <AiDraftModal
          room={MAX_QUESTIONS - questions.length}
          existing={questions.map((q) => q.text)}
          onClose={() => setModal(null)}
          onAdd={(added) => {
            setQuestions([...questions, ...added]);
            setModal(null);
          }}
        />
      )}

      {modal?.kind === "bank-pick" && (
        <BankPickerModal
          excludeIds={questions.flatMap((q) => (q.bankId ? [q.bankId] : []))}
          onClose={() => setModal(null)}
          onAdd={(items) => {
            const room = MAX_QUESTIONS - questions.length;
            setQuestions([
              ...questions,
              ...items.slice(0, room).map(
                (item): QuestionDraft => ({
                  text: item.text,
                  options: item.options,
                  correctOption: item.correctOption,
                  bankId: item.id,
                }),
              ),
            ]);
            setModal(null);
          }}
        />
      )}
    </div>
  );
}
