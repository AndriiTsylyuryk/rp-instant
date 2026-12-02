import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { GameDetails } from "@rp/shared";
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
  formatDateTime,
  fromLocalInput,
  toLocalInput,
} from "../../lib/datetime";

type Step = 1 | 2 | 3;
type Published = { code: string; screenToken: string };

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

const STEPS = ["Details", "Questions", "PIN and screen"];

/**
 * Three-step game creation wizard.
 *   1. Details: title, teams, date and stadium. After step 1 the game is saved
 *      as a draft (you can close the tab and come back from the games list).
 *   2. Questions: add on the left (own, AI, from the bank), an editable list on the right.
 *   3. Publish: the PIN and a link to the big screen.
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
  const [published, setPublished] = useState<Published | null>(null);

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

  // The wizard is for drafts only (a published game opens as the game page).
  if (game && game.status !== "draft" && !published) {
    return <Navigate to={`/admin/games/${game.id}`} replace />;
  }

  // Steps 2-3 are impossible without a saved game.
  const current: Step = !game ? 1 : step;

  return (
    <div>
      <h1>{game ? "Set up game" : "New game"}</h1>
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
          onPublished={(result) => {
            setPublished(result);
            setStep(3);
          }}
        />
      )}

      {current === 3 && game && published && (
        <PublishStep game={game} published={published} />
      )}
    </div>
  );
}

/* ───────── step 1: details ───────── */

const DetailsFields = GameDetails.extend({
  startsAt: z.string().min(1, "Pick a start date and time."),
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
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DetailsInput, unknown, DetailsValues>({
    resolver: zodResolver(DetailsFields),
    // Home team and stadium come from the club, but can be changed.
    defaultValues: {
      title: game?.title ?? "",
      homeTeam: game?.homeTeam ?? club.name,
      opponent: game?.opponent ?? "",
      stadium: game?.stadium ?? club.stadium,
      startsAt: toLocalInput(game?.startsAt ?? defaultStart()),
    },
  });
  const [serverError, setServerError] = useState<string | null>(null);

  const onSubmit = handleSubmit(async ({ startsAt, ...rest }) => {
    setServerError(null);
    try {
      const fields = {
        ...rest,
        stadium: rest.stadium ?? "",
        startsAt: fromLocalInput(startsAt),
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
    errors.startsAt?.message;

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
      <label>
        Start date and time
        <input type="datetime-local" {...register("startsAt")} />
      </label>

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
  onPublished,
}: {
  game: AdminGame;
  questions: QuestionDraft[];
  setQuestions: (questions: QuestionDraft[]) => void;
  onBack: () => void;
  onPublished: (result: Published) => void;
}) {
  const [modal, setModal] = useState<ModalState>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draftState, setDraftState] = useState<"saving" | "saved" | "error" | null>(
    null,
  );
  // What the server already has, so loading a draft does not trigger a save.
  const savedRef = useRef(JSON.stringify(questions.map(toSaved)));

  // Autosave the draft one second after the last change (debounce): typing or
  // adding several questions in a row sends one request, not one per change.
  useEffect(() => {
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
  }, [questions, game.id]);

  const emptySlots = Math.max(0, DEFAULT_QUESTIONS - questions.length);
  const full = questions.length >= MAX_QUESTIONS;

  function replaceAt(index: number, question: QuestionDraft) {
    setQuestions(questions.map((q, i) => (i === index ? question : q)));
  }

  async function saveAndPublish() {
    setBusy(true);
    setError(null);
    try {
      await saveQuestions(game.id, questions);
      onPublished(await publishGame(game.id));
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
            onClick={() => void saveAndPublish()}
          >
            Save and generate PIN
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

/* ───────── step 3: PIN and screen ───────── */

function PublishStep({
  game,
  published,
}: {
  game: AdminGame;
  published: Published;
}) {
  const origin = window.location.origin;
  const screenUrl = `${origin}/screen/${published.screenToken}`;

  return (
    <div className="publish">
      <p>The lobby is open. Players can join with this PIN:</p>
      <div className="pin">{published.code}</div>
      <p className="muted">
        Join link: {origin}/join?code={published.code}
        <br />
        Starts: {formatDateTime(game.startsAt)}
      </p>

      <div className="modal-actions">
        <button
          className="btn primary"
          onClick={() => window.open(screenUrl, "_blank", "noopener")}
        >
          Open big screen
        </button>
        <Link className="btn" to={`/admin/games/${game.id}`}>
          Go to game
        </Link>
        <Link className="btn" to="/admin/games">
          All games
        </Link>
      </div>
    </div>
  );
}
