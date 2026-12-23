import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Button } from "@mui/material";
import {
  archiveBankItem,
  createBankItem,
  listBank,
  TOPICS,
  updateBankItem,
} from "../../api/admin";
import type { BankItem, Page as Paged, QuestionDraft, Topic } from "../../api/admin";
import pencil from "../../assets/icons/pencil.svg";
import sparkle from "../../assets/sparkle.svg";
import { AiDraftModal } from "../../components/AiDraftModal";
import { QuestionModal } from "../../components/QuestionModal";
import { Toast } from "../../components/Toast.styles";
import { useT } from "../../i18n";
import { describeAdminError } from "../../lib/adminErrors";
import { dayLabel } from "../../lib/format";
import {
  Actions,
  AiButton,
  Answer,
  Buttons,
  Card,
  EditButton,
  Eyebrow,
  Filter,
  Filters,
  Foot,
  Head,
  Heading,
  Hidden,
  Label,
  Note,
  Page,
  Pager,
  Question,
  RemoveButton,
  Search,
  Table,
  Title,
  Toolbar,
  TopicPill,
  WriteButton,
} from "./AdminBank.styles";

type ModalState = { kind: "new" } | { kind: "edit"; item: BankItem } | null;

const FILTERS: (Topic | "")[] = ["", ...TOPICS];
const SEARCH_DELAY_MS = 300;

/** Question bank tab: topic filter, search, create, edit, remove. One page of 10 at a time. */
export default function AdminBank() {
  const { admin } = useT();
  const t = admin.bank;
  const [page, setPage] = useState(1);
  const [topic, setTopic] = useState<Topic | "">("");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [data, setData] = useState<Paged<BankItem> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalState>(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [toast, setToast] = useState({ open: false, text: "" });
  const latest = useRef(0);
  const card = useRef<HTMLElement>(null);

  const load = useCallback(async () => {
    // A slow answer to an older request must not replace a newer page.
    const request = ++latest.current;
    try {
      const res = await listBank({
        page,
        perPage: 10,
        topic: topic || undefined,
        q: search || undefined,
      });
      if (request !== latest.current) return;
      // The last question of the last page was removed: step back, do not show an empty page.
      if (res.items.length === 0 && page > 1) {
        setPage(Math.max(1, res.totalPages));
        return;
      }
      setData(res);
      setError(null);
    } catch (err) {
      if (request === latest.current) setError(describeAdminError(err));
    }
  }, [page, topic, search]);

  useEffect(() => {
    void load();
  }, [load]);

  // Search as you type: after a pause, from the first page.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query]);

  async function remove(item: BankItem) {
    if (!window.confirm(t.removeConfirm)) return;
    try {
      await archiveBankItem(item.id);
      setToast({ open: true, text: t.removed });
      await load();
      // The button that was pressed is gone: keep the keyboard in the card.
      card.current?.focus();
    } catch (err) {
      setError(describeAdminError(err));
    }
  }

  async function addDrafts(drafts: QuestionDraft[]) {
    setAiOpen(false);
    try {
      // shortcut: every AI question goes to the "club" topic, as in the game wizard; edit one to move it.
      await Promise.all(
        drafts.map((q) =>
          createBankItem({
            topic: "club",
            text: q.text,
            options: q.options,
            correctOption: q.correctOption,
            origin: "ai",
          }),
        ),
      );
      setToast({ open: true, text: t.added(drafts.length) });
    } catch (err) {
      setError(describeAdminError(err));
    }
    await load();
  }

  const filtered = Boolean(topic || search);

  return (
    <Page>
      <Head>
        <Heading>
          <Eyebrow>{data && (filtered ? t.found(data.totalItems) : t.saved(data.totalItems))}</Eyebrow>
          <Title>{t.title}</Title>
        </Heading>
        <Buttons>
          <WriteButton variant="outlined" onClick={() => setModal({ kind: "new" })}>
            <span aria-hidden>+</span> {t.writeQuestion}
          </WriteButton>
          <AiButton variant="contained" onClick={() => setAiOpen(true)}>
            <img src={sparkle} alt="" width={16} height={16} />
            {t.draftAi}
            <span aria-hidden>→</span>
          </AiButton>
        </Buttons>
      </Head>

      {error && (
        <Alert
          severity="error"
          action={
            data ? undefined : (
              <Button color="inherit" size="small" onClick={() => void load()}>
                {admin.tryAgain}
              </Button>
            )
          }
        >
          {error}
        </Alert>
      )}

      <Card ref={card} tabIndex={-1}>
        <Toolbar role="search" onSubmit={(e) => e.preventDefault()}>
          <Filters role="group" aria-label={t.topic}>
            {FILTERS.map((value) => (
              <Filter
                key={value || "all"}
                type="button"
                aria-pressed={topic === value}
                onClick={() => {
                  setTopic(value);
                  setPage(1);
                }}
              >
                {topic === value && <span aria-hidden>✓ </span>}
                {value ? admin.topics[value] : admin.allTopics}
              </Filter>
            ))}
          </Filters>
          <Search
            type="search"
            value={query}
            placeholder={t.search}
            onChange={(e) => setQuery(e.target.value)}
            slotProps={{ input: { "aria-label": t.search } }}
          />
        </Toolbar>

        {!data && !error && <Note role="status">{t.loading}</Note>}
        {data && data.items.length === 0 && <Note>{filtered ? t.noMatch : t.none}</Note>}

        {data && data.items.length > 0 && (
          <>
            <Table>
              <thead>
                <tr>
                  <th scope="col">{t.colQuestion}</th>
                  <th scope="col">{t.colTopic}</th>
                  <th scope="col">{t.colUsed}</th>
                  <th scope="col">{t.colLastUsed}</th>
                  <th scope="col">
                    <Hidden>{t.actions}</Hidden>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <Question>{item.text}</Question>
                      <Answer>
                        <Hidden>{t.rightAnswer}</Hidden>
                        <span aria-hidden>✓ </span>
                        {item.options[item.correctOption]}
                      </Answer>
                    </td>
                    <td>{item.topic ? <TopicPill>{admin.topics[item.topic]}</TopicPill> : "—"}</td>
                    <td>
                      <Label>{t.colUsed}</Label>
                      {item.usedCount}×
                    </td>
                    <td>
                      <Label>{t.colLastUsed}</Label>
                      {dayLabel(item.lastUsedAt)}
                    </td>
                    <td>
                      <Actions>
                        <EditButton
                          type="button"
                          aria-label={t.editOf(item.text)}
                          onClick={() => setModal({ kind: "edit", item })}
                        >
                          <img src={pencil} alt="" width={16} height={16} />
                        </EditButton>
                        <RemoveButton
                          type="button"
                          aria-label={t.removeOf(item.text)}
                          onClick={() => void remove(item)}
                        >
                          {admin.remove}
                        </RemoveButton>
                      </Actions>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>

            <Foot>
              <p>{t.foot(data.totalItems)}</p>
              {data.totalPages > 1 && (
                <Pager
                  count={data.totalPages}
                  page={page}
                  siblingCount={0}
                  variant="outlined"
                  shape="rounded"
                  onChange={(_, next) => setPage(next)}
                />
              )}
            </Foot>
          </>
        )}
      </Card>

      {modal && (
        <QuestionModal
          title={modal.kind === "new" ? t.newQuestion : t.editQuestion}
          initial={
            modal.kind === "edit"
              ? {
                  text: modal.item.text,
                  options: modal.item.options,
                  correctOption: modal.item.correctOption,
                }
              : undefined
          }
          topic={modal.kind === "edit" ? (modal.item.topic ?? "club") : "club"}
          onClose={() => setModal(null)}
          onSave={async (question, topicValue) => {
            if (modal.kind === "new") {
              await createBankItem({
                topic: topicValue,
                text: question.text,
                options: question.options,
                correctOption: question.correctOption,
                origin: "manual",
              });
            } else {
              await updateBankItem(modal.item.id, {
                topic: topicValue,
                text: question.text,
                options: question.options,
                correctOption: question.correctOption,
              });
            }
            setModal(null);
            setToast({ open: true, text: t.questionSaved });
            await load();
          }}
        />
      )}

      {aiOpen && (
        <AiDraftModal
          room={10} // the most the AI drafts at once
          existing={data?.items.map((item) => item.text) ?? []}
          addLabel={t.addToBank}
          onClose={() => setAiOpen(false)}
          onAdd={(drafts) => void addDrafts(drafts)}
        />
      )}

      <Toast
        open={toast.open}
        autoHideDuration={2500}
        onClose={() => setToast((shown) => ({ ...shown, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        message={toast.text}
      />
    </Page>
  );
}
