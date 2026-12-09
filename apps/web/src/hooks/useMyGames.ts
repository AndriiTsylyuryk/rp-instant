import { useCallback, useEffect, useState } from "react";
import type { FanGame } from "@rp/shared";
import { fetchMyGames } from "../api/account";

/** The fan's games, a page at a time. */
export function useMyGames() {
  const [items, setItems] = useState<FanGame[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const loadMore = useCallback(async () => {
    setBusy(true);
    setError(false);
    try {
      const res = await fetchMyGames(page + 1);
      setItems((prev) => [...prev, ...res.items]);
      setPage(res.page);
      setTotalPages(res.totalPages);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }, [page]);

  useEffect(() => {
    void loadMore();
    // First page only on mount; later pages come from the button.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { items, busy, error, hasMore: page < totalPages, loadMore };
}
