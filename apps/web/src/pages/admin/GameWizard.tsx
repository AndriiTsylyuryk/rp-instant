import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Alert, Button, TextField, ToggleButton, ToggleButtonGroup } from "@mui/material";
import {
  buildSchedule,
  COUNTDOWN_MS,
  GameDetails,
  hasCountdownStarted,
  QUESTION_TIME_S,
} from "@rp/shared";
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
import sparkle from "../../assets/sparkle.svg";
import { pad2 } from "../../lib/format";
import {
  Actions,
  AiGradient,
  BankButton,
  Caption,
  Card,
  EditButton,
  Eyebrow,
  Heading,
  Hint,
  InBank,
  Panel,
  PanelHead,
  PanelNote,
  RemoveButton,
  Row,
  Rows,
  RowTools,
  Segments,
  StepRow,
  Stepper,
  Tag,
  ToolCard,
  Tools,
  Workspace,
} from "./GameWizard.styles";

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

/** The two steps of the wizard; a finished step takes you back to it when `onBack` is given. */
function Steps({ current, onBack }: { current: Step; onBack?: () => void }) {
  return (
    <Stepper>
      {STEPS.map((label, i) => {
        const done = i + 1 < current;
        const content = (
          <>
            <span>{done ? "✓" : i + 1}</span>
            {label}
          </>
        );
        return (
          <li
            key={label}
            data-state={i + 1 === current ? "current" : done ? "done" : undefined}
            aria-current={i + 1 === current ? "step" : undefined}
          >
            {done && onBack ? <button type="button" onClick={onBack}>{content}</button> : content}
          </li>
        );
      })}
    </Stepper>
  );
}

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
  const time = useWatch({ control, name: "time" });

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

  /** RHF props for an MUI text field: ref and the error state. */
  function field(name: "title" | "homeTeam" | "opponent" | "stadium" | "date" | "time") {
    const { ref, ...props } = register(name);
    return { ...props, inputRef: ref, error: !!errors[name], fullWidth: true };
  }

  return (
    <>
      <Steps current={1} />
      <h1>{!game ? "New game." : game.status === "draft" ? "Set up game." : "Edit game."}</h1>
      <Card onSubmit={onSubmit} noValidate>
        <Caption>
          Game title
          <TextField {...field("title")} slotProps={{ htmlInput: { maxLength: 80 } }} />
        </Caption>
        <Caption data-half>
          Home
          <TextField {...field("homeTeam")} slotProps={{ htmlInput: { maxLength: 60 } }} />
        </Caption>
        <Caption data-half>
          Opponent
          <TextField {...field("opponent")} slotProps={{ htmlInput: { maxLength: 60 } }} />
        </Caption>
        {!manual && (
          <Caption data-half>
            Date
            <TextField type="date" {...field("date")} />
          </Caption>
        )}
        <Segments data-half data-col2={manual || undefined}>
          <span id="start-mode">Start</span>
          <Controller
            control={control}
            name="start"
            render={({ field: { value, onChange } }) => (
              <ToggleButtonGroup
                exclusive
                value={value}
                aria-labelledby="start-mode"
                onChange={(_, next) => next && onChange(next)}
              >
                <ToggleButton value="time">At a set time</ToggleButton>
                <ToggleButton value="manual">Manually</ToggleButton>
              </ToggleButtonGroup>
            )}
          />
        </Segments>
        {!manual && (
          <Caption data-half>
            Countdown starts at
            <TextField type="time" {...field("time")} />
          </Caption>
        )}
        <Caption>
          Venue
          <TextField {...field("stadium")} slotProps={{ htmlInput: { maxLength: 80 } }} />
        </Caption>
        <Hint>
          {manual
            ? "You press start on game night. The 3-minute countdown starts when you do."
            : `The 3-minute countdown starts on the big screen at ${time || "the time you pick"}.`}
        </Hint>

        {(fieldError ?? serverError) && (
          <Alert severity="error">{fieldError ?? serverError}</Alert>
        )}
        <Actions>
          <Button variant="outlined" component={Link} to="/admin/games">
            Cancel
          </Button>
          <Button type="submit" variant="contained" loading={isSubmitting}>
            Next: questions →
          </Button>
        </Actions>
      </Card>
    </>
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
  // How long the quiz itself runs (the countdown before it is not counted).
  const seconds = Math.round(
    buildSchedule(questions.map(() => ({ kind: "quiz" as const }))).endsAt / 1000,
  );
  const duration = seconds < 60 ? `${seconds} s` : `${Math.round(seconds / 60)} min`;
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
    <>
      <StepRow>
        <Steps current={2} onBack={busy ? undefined : onBack} />
        <Button
          variant="contained"
          loading={busy}
          disabled={questions.length === 0}
          onClick={() => void save()}
        >
          Save game
        </Button>
      </StepRow>
      <Heading>
        <div>
          <Eyebrow>
            {game.title} · vs {game.opponent}
          </Eyebrow>
          <h1>Questions.</h1>
        </div>
        <p>{QUESTION_TIME_S} seconds per question</p>
      </Heading>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Workspace>
        <Tools>
          <ToolCard>
            <div>
              <h2>Write your own</h2>
              <p>Type a question and four answers.</p>
            </div>
            <Button
              variant="outlined"
              disabled={full}
              onClick={() => setModal({ kind: "edit", index: null })}
            >
              + Write a question
            </Button>
          </ToolCard>
          <ToolCard>
            <div>
              <h2>Draft with AI</h2>
              <p>Pick a topic. Keep the drafts you like.</p>
            </div>
            <Button
              variant="contained"
              disabled={full}
              sx={AiGradient}
              onClick={() => setModal({ kind: "ai" })}
            >
              <img src={sparkle} alt="" />
              &nbsp;Draft with AI&nbsp;→
            </Button>
          </ToolCard>
          <ToolCard>
            <div>
              <h2>Question bank</h2>
              <p>Saved questions from past games.</p>
            </div>
            <Button
              variant="outlined"
              disabled={full}
              onClick={() => setModal({ kind: "bank-pick" })}
            >
              Pick from the bank →
            </Button>
          </ToolCard>
        </Tools>

        <Panel>
          <PanelHead>
            <h2>
              {questions.length} {questions.length === 1 ? "question" : "questions"}
              {seconds > 0 && <span> · about {duration}</span>}
            </h2>
            {draftState && (
              <p role="status">
                {draftState === "saving" && "Saving draft…"}
                {draftState === "saved" && "Draft saved."}
                {draftState === "error" && "Could not save the draft. Check the connection."}
              </p>
            )}
          </PanelHead>
          <Rows>
            {questions.map((q, i) => (
              <Row key={i}>
                <span>{pad2(i + 1)}</span>
                <p>{q.text}</p>
                <RowTools>
                  {(q.bankId || q.origin) && <Tag>{q.bankId ? "Bank" : q.origin === "ai" ? "AI" : "Mine"}</Tag>}
                  {q.bankId ? (
                    <InBank>✓ In bank</InBank>
                  ) : (
                    <BankButton
                      size="small"
                      variant="outlined"
                      aria-label={`Save question ${i + 1} to the bank`}
                      onClick={() => setModal({ kind: "bank-save", index: i })}
                    >
                      + Save to bank
                    </BankButton>
                  )}
                  <EditButton
                    size="small"
                    variant="text"
                    aria-label={`Edit question ${i + 1}`}
                    onClick={() => setModal({ kind: "edit", index: i })}
                  >
                    Edit
                  </EditButton>
                  <RemoveButton
                    aria-label={`Remove question ${i + 1}`}
                    onClick={() => setQuestions(questions.filter((_, j) => j !== i))}
                  >
                    ✕
                  </RemoveButton>
                </RowTools>
              </Row>
            ))}
            {Array.from({ length: emptySlots }, (_, i) => (
              <Row key={`empty-${i}`} data-empty>
                <span>{pad2(questions.length + i + 1)}</span>
                <p>Empty slot</p>
              </Row>
            ))}
          </Rows>
          <PanelNote>AI can get facts wrong. Read every question before the game.</PanelNote>
        </Panel>
      </Workspace>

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
            const item = await createBankItem({
              topic,
              text: question.text,
              options: question.options,
              correctOption: question.correctOption,
              origin: savingToBank.origin === "ai" ? "ai" : "saved_from_game",
            });
            // The game's question is now the one in the bank (with the edits made in the
            // dialog): it shows "In bank", and the bank picker will not offer it again.
            replaceAt(modal.index, { ...question, bankId: item.id });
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
    </>
  );
}
