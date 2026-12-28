import { useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Alert, Button, TextField, ToggleButton, ToggleButtonGroup } from "@mui/material";
import { Pencil } from "lucide-react";
import { buildSchedule, GameDetails, isStarting, MAX_PROMOS, QUESTION_TIME_S } from "@rp/shared";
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
  savePromos,
  saveQuestions,
  updateGame,
} from "../../api/admin";
import type {
  AdminGame,
  AdminPromo,
  AdminQuestion,
  Club,
  PromoSave,
  QuestionDraft,
} from "../../api/admin";
import { AiDraftModal } from "../../components/AiDraftModal";
import { BankPickerModal } from "../../components/BankPickerModal";
import { PromoBadge } from "../../components/PromoBadge.styles";
import { PromoModal } from "../../components/PromoModal";
import { QuestionModal } from "../../components/QuestionModal";
import { LogoPlate } from "../../components/SponsorPill.styles";
import { Toast } from "../../components/Toast.styles";
import { ruleText, useT } from "../../i18n";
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
  Lists,
  Panel,
  PanelHead,
  PanelNote,
  PanelTools,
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

/** A saved promo sent back as it is: its logo stays (only a new one is sent). */
const keep = ({ id, text, options, sponsorName }: AdminPromo): PromoSave => ({
  id,
  text,
  options,
  sponsorName,
});

function toDraft(q: AdminQuestion): QuestionDraft {
  return {
    text: q.text,
    options: q.options,
    correctOption: q.correctOption,
    bankId: q.bankId,
  };
}

/** The two steps of the wizard; a finished step takes you back to it when `onBack` is given. */
function Steps({ current, onBack }: { current: Step; onBack?: () => void }) {
  const t = useT().admin.wizard;
  return (
    <Stepper>
      {[t.stepGame, t.stepQuestions].map((label, i) => {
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
  const [promos, setPromos] = useState<AdminPromo[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [step, setStep] = useState<Step>(params.get("step") === "2" ? 2 : 1);
  const [now] = useState(() => Date.now());
  const t = useT().admin.wizard;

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
          setPromos(loaded.promos);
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

  if (loading) return <p>{t.loading}</p>;
  if (loadError || !club) return <p role="alert">{loadError}</p>;

  // Drafts, and published games that are not starting yet, can be edited (same rule as the
  // server); anything else opens as the game page.
  if (
    game &&
    game.status !== "draft" &&
    (game.status !== "lobby" || isStarting(game.startsAt, now))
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
          promos={promos}
          setPromos={setPromos}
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
  .refine((v) => v.date !== "", { message: "date_required", path: ["date"] })
  .refine((v) => v.start === "manual" || v.time !== "", {
    message: "time_required",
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
  const tt = useT();
  const t = tt.admin.wizard;
  // The form holds when the game starts; a game started by hand has only its planned day.
  const initial = toLocalInput(!game ? defaultStart() : (game.startsAt ?? game.date));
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
    if (!game || !window.confirm(t.deleteConfirm)) return;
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
          : fromLocalInput(`${date}T${time}`),
      };
      onSaved(
        game ? await updateGame(game.id, fields) : await createGame(fields),
      );
    } catch (err) {
      setServerError(describeAdminError(err));
    }
  });

  const fieldError = ruleText(
    tt,
    errors.title?.message ??
      errors.homeTeam?.message ??
      errors.opponent?.message ??
      errors.date?.message ??
      errors.time?.message,
  );

  /** RHF props for an MUI text field: ref and the error state. */
  function field(name: "title" | "homeTeam" | "opponent" | "date" | "time") {
    const { ref, ...props } = register(name);
    return { ...props, inputRef: ref, error: !!errors[name], fullWidth: true };
  }

  return (
    <>
      <Steps current={1} />
      <h1>{!game ? t.newGame : game.status === "draft" ? t.setUp : t.editGame}</h1>
      <Card onSubmit={onSubmit} noValidate>
        <Caption>
          {t.gameTitle}
          <TextField {...field("title")} slotProps={{ htmlInput: { maxLength: 80 } }} />
        </Caption>
        <Caption data-half>
          {t.home}
          <TextField {...field("homeTeam")} slotProps={{ htmlInput: { maxLength: 60 } }} />
        </Caption>
        <Caption data-half>
          {t.opponent}
          <TextField {...field("opponent")} slotProps={{ htmlInput: { maxLength: 60 } }} />
        </Caption>
        <Caption data-half>
          {t.date}
          <TextField type="date" {...field("date")} />
        </Caption>
        <Segments data-half>
          <span id="start-mode">{t.start}</span>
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
                <ToggleButton value="time">{t.atSetTime}</ToggleButton>
                <ToggleButton value="manual">{t.manually}</ToggleButton>
              </ToggleButtonGroup>
            )}
          />
        </Segments>
        {!manual && (
          <Caption data-half>
            {t.startsAt}
            <TextField type="time" {...field("time")} />
          </Caption>
        )}
        <Hint>
          {manual ? t.manualHint : t.timeHint(time)}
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
              {t.deleteGame}
            </DeleteButton>
          )}
          <Button variant="outlined" component={Link} to="/admin/games">
            {tt.admin.cancel}
          </Button>
          <Button type="submit" variant="contained" loading={isSubmitting} disabled={deleting}>
            {t.nextQuestions}
          </Button>
        </Actions>
      </Card>
    </>
  );
}

/* ───────── step 2: questions ───────── */

type ModalState =
  | { kind: "edit"; index: number | null }
  | { kind: "promo"; index: number | null }
  | { kind: "bank-pick" }
  | { kind: "ai" }
  | null;

function QuestionsStep({
  game,
  questions,
  setQuestions,
  promos,
  setPromos,
  onBack,
  onSaved,
}: {
  game: AdminGame;
  questions: QuestionDraft[];
  setQuestions: Dispatch<SetStateAction<QuestionDraft[]>>;
  promos: AdminPromo[];
  setPromos: (promos: AdminPromo[]) => void;
  onBack: () => void;
  onSaved: () => void;
}) {
  const { admin } = useT();
  const t = admin.wizard;
  const [modal, setModal] = useState<ModalState>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The question being saved to the bank, and the "Saved" snackbar.
  const [banking, setBanking] = useState<QuestionDraft | null>(null);
  const [saved, setSaved] = useState(false);
  // A promo is saved on the server at once (with its logo), not by the autosave below.
  const [promoBusy, setPromoBusy] = useState(false);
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
  // How long the quiz itself runs, from its first question (the promos open it).
  const quizMs = buildSchedule([
    ...promos.map(() => ({ kind: "promo" as const })),
    ...questions.map(() => ({ kind: "quiz" as const })),
  ]).endsAt;
  const full = questions.length >= MAX_QUESTIONS;

  function replaceAt(index: number, question: QuestionDraft) {
    setQuestions(questions.map((q, i) => (i === index ? question : q)));
  }

  async function removePromo(index: number) {
    // Saved at once, with its logo gone: not undone by leaving the page.
    if (!window.confirm(t.removePromoConfirm)) return;
    setPromoBusy(true);
    setError(null);
    try {
      setPromos(await savePromos(game.id, promos.filter((_, i) => i !== index).map(keep)));
    } catch (err) {
      setError(describeAdminError(err));
    } finally {
      setPromoBusy(false);
    }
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
          {t.saveGame}
        </Button>
      </StepRow>
      <Heading>
        <div>
          <Eyebrow>
            {game.title} · vs {game.opponent}
          </Eyebrow>
          <h1>{t.questions}</h1>
        </div>
        <p>{t.perQuestion(QUESTION_TIME_S)}</p>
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
              <h2>{t.draftAi}</h2>
              <p>{t.draftAiText}</p>
            </div>
            <Button
              variant="contained"
              disabled={full}
              sx={AiGradient}
              onClick={() => setModal({ kind: "ai" })}
            >
              <img src={sparkle} alt="" />
              &nbsp;{t.draftAi}&nbsp;→
            </Button>
          </ToolCard>
          <ToolCard>
            <div>
              <h2>{t.writeOwn}</h2>
              <p>{t.writeOwnText}</p>
            </div>
            <Button
              variant="outlined"
              disabled={full}
              onClick={() => setModal({ kind: "edit", index: null })}
            >
              {t.writeQuestion}
            </Button>
          </ToolCard>
          <ToolCard>
            <div>
              <h2>{t.bank}</h2>
            </div>
            <Button
              variant="outlined"
              disabled={full}
              onClick={() => setModal({ kind: "bank-pick" })}
            >
              {t.pickFromBank}
            </Button>
          </ToolCard>
        </Tools>

        <Lists>
          <Panel>
            <PanelHead>
              <h2>
                {t.promos}
                <span> · {t.optional}</span>
              </h2>
              <PanelTools>
                <p>{promos.length ? t.promosHint : t.promosEmpty}</p>
                {promos.length < MAX_PROMOS && (
                  <BankButton size="small" onClick={() => setModal({ kind: "promo", index: null })}>
                    {t.addPromo}
                  </BankButton>
                )}
              </PanelTools>
            </PanelHead>
            {promos.length > 0 && (
              <Rows>
                {promos.map((p, i) => (
                  <Row key={p.id} data-promo>
                    <div>
                      <PromoBadge>{t.promoTag}</PromoBadge>
                    </div>
                    <p>{p.text}</p>
                    <RowTools>
                      {p.logoUrl && (
                        <LogoPlate>
                          <img src={p.logoUrl} alt={p.sponsorName} />
                        </LogoPlate>
                      )}
                      <EditButton
                        aria-label={t.editPromoOf(i + 1)}
                        onClick={() => setModal({ kind: "promo", index: i })}
                      >
                        <Pencil size={16} />
                      </EditButton>
                      <RemoveButton
                        aria-label={t.removePromoOf(i + 1)}
                        disabled={promoBusy}
                        onClick={() => void removePromo(i)}
                      >
                        ✕
                      </RemoveButton>
                    </RowTools>
                  </Row>
                ))}
              </Rows>
            )}
          </Panel>

          <Panel>
            <PanelHead>
              <h2>
                {admin.questionCount(questions.length)}
                {quizMs > 0 && <span> · {admin.about(formatDuration(quizMs))}</span>}
              </h2>
              {draftState && (
                <p role="status">
                  {draftState === "saving" && t.savingDraft}
                  {draftState === "saved" && t.draftSaved}
                  {draftState === "error" && t.draftFailed}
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
                      <Tag>{t.bankTag}</Tag>
                    ) : (
                      <BankButton
                        size="small"
                        disabled={!!banking}
                        aria-label={t.saveToBankOf(i + 1)}
                        onClick={() => void saveToBank(q)}
                      >
                        {t.saveToBank}
                      </BankButton>
                    )}
                    <EditButton
                      aria-label={t.editOf(i + 1)}
                      onClick={() => setModal({ kind: "edit", index: i })}
                    >
                      <Pencil size={16} />
                    </EditButton>
                    <RemoveButton
                      aria-label={t.removeOf(i + 1)}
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
                  <p>{t.emptySlot}</p>
                </Row>
              ))}
            </Rows>
            <PanelNote>{t.aiWarning}</PanelNote>
          </Panel>
        </Lists>
      </Workspace>

      {modal?.kind === "edit" && (
        <QuestionModal
          title={modal.index === null ? t.newQuestion : t.editQuestion}
          eyebrow={t.questionNo(pad2(modal.index === null ? questions.length + 1 : modal.index + 1))}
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

      {modal?.kind === "promo" && (
        <PromoModal
          title={modal.index === null ? admin.promo.add : admin.promo.edit}
          initial={modal.index === null ? undefined : promos[modal.index]}
          onClose={() => setModal(null)}
          onSave={async (promo) => {
            const next =
              modal.index === null
                ? [...promos.map(keep), promo]
                : promos.map((p, i) => (i === modal.index ? { ...promo, id: p.id } : keep(p)));
            setPromos(await savePromos(game.id, next));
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

      <Toast
        open={saved}
        autoHideDuration={3000}
        onClose={() => setSaved(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        message={t.savedToBank}
      />
    </>
  );
}
