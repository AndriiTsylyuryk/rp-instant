import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { listBank, TOPICS } from "../api/admin";
import type { BankItem, Page, Topic } from "../api/admin";
import { useT } from "../i18n";
import { describeAdminError } from "../lib/adminErrors";
import { Modal } from "./Modal";

type Props = {
  excludeIds: string[];
  onAdd: (items: BankItem[]) => void;
  onClose: () => void;
};

const PER_PAGE = 8;

export function BankPickerModal({ excludeIds, onAdd, onClose }: Props) {
  const { admin } = useT();
  const t = admin.picker;
  const [page, setPage] = useState(1);
  const [topic, setTopic] = useState<Topic | "">("");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [data, setData] = useState<Page<BankItem> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Map<string, BankItem>>(new Map());

  useEffect(() => {
    let cancelled = false;
    listBank({
      page,
      perPage: PER_PAGE,
      topic: topic || undefined,
      q: search || undefined,
    })
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(describeAdminError(err));
      });
    return () => {
      cancelled = true;
    };
  }, [page, topic, search]);

  function toggle(item: BankItem) {
    setSelected((prev) => {
      const next = new Map(prev);
      if (next.has(item.id)) next.delete(item.id);
      else next.set(item.id, item);
      return next;
    });
  }

  function onSearch(e: FormEvent) {
    e.preventDefault();
    setPage(1);
    setSearch(query.trim());
  }

  return (
    <Modal title={t.title} onClose={onClose}>
      <form className="toolbar" onSubmit={onSearch}>
        <select
          value={topic}
          onChange={(e) => {
            setPage(1);
            setTopic(e.target.value as Topic | "");
          }}
        >
          <option value="">{t.allTopics}</option>
          {TOPICS.map((value) => (
            <option key={value} value={value}>
              {admin.topics[value]}
            </option>
          ))}
        </select>
        <input
          placeholder={t.search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="btn">{t.searchButton}</button>
      </form>

      {error && <p role="alert">{error}</p>}
      {!data && !error && <p>{t.loading}</p>}
      {data && data.items.length === 0 && <p>{t.none}</p>}

      <ul className="pick-list">
        {data?.items.map((item) => {
          const already = excludeIds.includes(item.id);
          return (
            <li key={item.id}>
              <label>
                <input
                  type="checkbox"
                  disabled={already}
                  checked={already || selected.has(item.id)}
                  onChange={() => toggle(item)}
                />{" "}
                <strong>{item.text}</strong>
                <span className="muted">
                  {" "}
                  · {item.topic ? admin.topics[item.topic] : t.noTopic} · {t.answer}{" "}
                  {item.options[item.correctOption]}
                  {already ? t.alreadyAdded : ""}
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      {data && data.totalPages > 1 && (
        <div className="pager">
          <button
            className="btn"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            {t.previous}
          </button>
          <span>
            {data.page} / {data.totalPages}
          </span>
          <button
            className="btn"
            disabled={page >= data.totalPages}
            onClick={() => setPage(page + 1)}
          >
            {admin.next}
          </button>
        </div>
      )}

      <div className="modal-actions">
        <button className="btn" onClick={onClose}>
          {admin.cancel}
        </button>
        <button
          className="btn primary"
          disabled={selected.size === 0}
          onClick={() => onAdd([...selected.values()])}
        >
          {t.addSelected(selected.size)}
        </button>
      </div>
    </Modal>
  );
}
