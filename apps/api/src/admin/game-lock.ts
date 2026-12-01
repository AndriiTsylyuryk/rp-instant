const tails = new Map<string, Promise<unknown>>();

export function withGameLock<T>(gameId: string, fn: () => Promise<T>): Promise<T> {
  const run = (tails.get(gameId) ?? Promise.resolve()).then(fn);
  const tail = run.then(
    () => undefined,
    () => undefined,
  );
  tails.set(gameId, tail);
  void tail.then(() => {
    if (tails.get(gameId) === tail) tails.delete(gameId);
  });
  return run;
}
