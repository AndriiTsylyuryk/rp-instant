import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  archiveBankItem,
  createBankItem,
  listBank,
  TOPICS,
  updateBankItem,
} from "../../api/admin";
import type { BankItem, Page, Topic } from "../../api/admin";
import { QuestionModal } from "../../components/QuestionModal";
import { describeAdminError } from "../../lib/adminErrors";

type ModalState = { kind: "new" } | { kind: "edit"; item: BankItem } | null;

/** Вкладка Question bank: пошук, фільтр за темою, створення, правка, архівація. */
export default function AdminBank() {
  const [page, setPage] = useState(1);
  const [topic, setTopic] = useState<Topic | "">("");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [data, setData] = useState<Page<BankItem> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalState>(null);

  const load = useCallback(async () => {
    try {
      setData(
        await listBank({
          page,
          perPage: 10,
          topic: topic || undefined,
          q: search || undefined,
        }),
      );
      setError(null);
    } catch (err) {
      setError(describeAdminError(err));
    }
  }, [page, topic, search]);

  useEffect(() => {
    void load();
  }, [load]);

  function onSearch(e: FormEvent) {
    e.preventDefault();
    setPage(1);
    setSearch(query.trim());
  }

  async function archive(item: BankItem) {
    if (!window.confirm("Archive this question?")) return;
    try {
      await archiveBankItem(item.id);
      await load();
    } catch (err) {
      setError(describeAdminError(err));
    }
  }

  return (
    <div>
      <div className="page-head">
        <h1>Question bank</h1>
        <button className="btn primary" onClick={() => setModal({ kind: "new" })}>
          New question
        </button>
      </div>

      <form className="toolbar" onSubmit={onSearch}>
        <select
          value={topic}
          onChange={(e) => {
            setPage(1);
            setTopic(e.target.value as Topic | "");
          }}
        >
          <option value="">All topics</option>
          {TOPICS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <input
          placeholder="Search…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="btn">Search</button>
      </form>

      {error && <p role="alert">{error}</p>}
      {!data && !error && <p>Loading…</p>}
      {data && data.items.length === 0 && <p>No questions yet.</p>}

      {data && data.items.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>Question</th>
              <th>Topic</th>
              <th>Answer</th>
              <th>Used</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data.items.map((item) => (
              <tr key={item.id}>
                <td>{item.text}</td>
                <td>{item.topic ?? "—"}</td>
                <td>{item.options[item.correctOption]}</td>
                <td>{item.usedCount}</td>
                <td className="row-actions">
                  <button
                    className="btn"
                    onClick={() => setModal({ kind: "edit", item })}
                  >
                    Edit
                  </button>
                  <button className="btn" onClick={() => void archive(item)}>
                    Archive
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {data && data.totalPages > 1 && (
        <div className="pager">
          <button
            className="btn"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <span>
            {data.page} / {data.totalPages}
          </span>
          <button
            className="btn"
            disabled={page >= data.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}

      {modal && (
        <QuestionModal
          title={modal.kind === "new" ? "New bank question" : "Edit question"}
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
            await load();
          }}
        />
      )}
    </div>
  );
}
