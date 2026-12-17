import { useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Alert, Button, TextField, ToggleButton, ToggleButtonGroup } from "@mui/material";
import { Pencil } from "lucide-react";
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
  deleteGame,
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
import { Toast } from "../../components/Toast.styles";
import { describeAdminError } from "../../lib/adminErrors";
import {
  defaultStart,
  fromLocalInput,
  toLocalInput,
} from "../../lib/datetime";
import sparkle from "../../assets/sparkle.svg";
import { formatDuration, pad2 } from "../../lib/format";
import {
  Actions,
  AiGradient,
  BankButton,
  Caption,
  Card,
  DeleteButton,
  EditButton,
  Eyebrow,
  Heading,
  Hint,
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
 *   1. Game: title, teams and how it starts (at a set time or by hand).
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
          onDeleted={() => navigate("/admin/games", { replace: true })}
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

/**
 * A game started by hand has no start time, only a day. Noon is saved as its time so that the
 * day is the same in every time zone (the API never reads it as a time to start at).
 */
const MANUAL_TIME = "12:00";

const DetailsFields = GameDetails.extend({
  start: z.enum(["time", "manual"]),
  date: z.string(),
  time: z.string(),
})
  .refine((v) => v.date !== "", { message: "Pick a date.", path: ["date"] })
  .refine((v) => v.start === "manual" || v.time !== "", {
    message: "Pick a start time.",
    path: ["time"],
  });
type DetailsInput = z.input<typeof DetailsFields>;
type DetailsValues = z.output<typeof DetailsFields>;

function DetailsStep({
  club,
  game,
  onSaved,
  onDeleted,
}: {
  club: Club;
  game: AdminGame | null;
  onSaved: (game: AdminGame) => void;
  onDeleted: () => void;
}) {
  // The form holds when the countdown starts; the game itself starts COUNTDOWN_MS later.
  // A game started by hand has only its planned day.
  const initial = toLocalInput(
    !game
      ? defaultStart()
      : game.startsAt !== null
        ? game.startsAt - COUNTDOWN_MS
        : game.date,
  );
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<DetailsInput, unknown, DetailsValues>({
    resolver: zodResolver(DetailsFields),
    // The home team comes from the club, but can be changed.
    defaultValues: {
      title: game?.title ?? "",
      homeTeam: game?.homeTeam ?? club.name,
      opponent: game?.opponent ?? "",
      start: game && game.startsAt === null ? "manual" : "time",
      date: initial.slice(0, 10),
      time: initial.slice(11),
    },
  });
  const [serverError, setServerError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function remove() {
    if (
      !game ||
      !window.confirm(
        "Delete this game? It is removed with its questions and the PIN stops working. This cannot be undone.",
      )
    ) {
      return;
    }
    setServerError(null);
    setDeleting(true);
    try {
      await deleteGame(game.id);
      onDeleted();
    } catch (err) {
      setServerError(describeAdminError(err));
      setDeleting(false);
    }
  }

  const manual = useWatch({ control, name: "start" }) === "manual";
  const time = useWatch({ control, name: "time" });

  const onSubmit = handleSubmit(async ({ start, date, time, ...rest }) => {
    setServerError(null);
    try {
      const manual = start === "manual";
      const fields = {
        ...rest,
        manual,
        startsAt: manual
          ? fromLocalInput(`${date}T${MANUAL_TIME}`)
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
    errors.date?.message ??
    errors.time?.message;

  /** RHF props for an MUI text field: ref and the error state. */
  function field(name: "title" | "homeTeam" | "opponent" | "date" | "time") {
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
        <Caption data-half>
          Date
          <TextField type="date" {...field("date")} />
        </Caption>
        <Segments data-half>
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
        <Hint>
          {manual
            ? "You press start on game night. The 3-minute countdown begins within 35 seconds of your press."
            : `The 3-minute countdown starts on the big screen at ${time || "the time you pick"}.`}
        </Hint>

        {(fieldError ?? serverError) && (
          <Alert severity="error">{fieldError ?? serverError}</Alert>
        )}
        <Actions>
          {game && (
            <DeleteButton
              type="button"
              variant="text"
              color="error"
              size="small"
              disabled={deleting || isSubmitting}
              onClick={() => void remove()}
            >
              Delete game
            </DeleteButton>
          )}
          <Button variant="outlined" component={Link} to="/admin/games">
            Cancel
          </Button>
          <Button type="submit" variant="contained" loading={isSubmitting} disabled={deleting}>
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
  setQuestions: Dispatch<SetStateAction<QuestionDraft[]>>;
  onBack: () => void;
  onSaved: () => void;
}) {
  const [modal, setModal] = useState<ModalState>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The question being saved to the bank, and the "Saved" snackbar.
  const [banking, setBanking] = useState<QuestionDraft | null>(null);
  const [saved, setSaved] = useState(false);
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
  const quizMs = buildSchedule(questions.map(() => ({ kind: "quiz" as const }))).endsAt;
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

  // shortcut: every question goes to the "club" topic; add a topic picker if managers need to sort the bank.
  async function saveToBank(question: QuestionDraft) {
    setBanking(question);
    setError(null);
    try {
      const item = await createBankItem({
        topic: "club",
        text: question.text,
        options: question.options,
        correctOption: question.correctOption,
        origin: question.origin === "ai" ? "ai" : "saved_from_game",
      });
      // The game's question is now the one in the bank: it gets the Bank tag and the
      // bank picker will not offer it again. Matched by identity: the list may have changed.
      setQuestions((all) => all.map((q) => (q === question ? { ...q, bankId: item.id } : q)));
      setSaved(true);
    } catch (err) {
      setError(describeAdminError(err));
    } finally {
      setBanking(null);
    }
  }

  const editing =
    modal?.kind === "edit" && modal.index !== null
      ? questions[modal.index]
      : undefined;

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
              {quizMs > 0 && <span> · about {formatDuration(quizMs)}</span>}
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
                  {q.bankId ? (
                    <Tag>Bank</Tag>
                  ) : (
                    <BankButton
                      size="small"
                      disabled={!!banking}
                      aria-label={`Save question ${i + 1} to the bank`}
                      onClick={() => void saveToBank(q)}
                    >
                      + Save to bank
                    </BankButton>
                  )}
                  <EditButton
                    aria-label={`Edit question ${i + 1}`}
                    onClick={() => setModal({ kind: "edit", index: i })}
                  >
                    <Pencil size={16} />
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
          title={modal.index === null ? "New question." : "Edit question."}
          eyebrow={`Question ${pad2(modal.index === null ? questions.length + 1 : modal.index + 1)}`}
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

      <Toast
        open={saved}
        autoHideDuration={3000}
        onClose={() => setSaved(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        message="Saved to the question bank"
      />
    </>
  );
}
