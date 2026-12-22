/** Unguessable ID for orders and saved addresses. */
export function randomId(): string {
  return crypto.randomUUID();
}

/** Returns a shuffled copy (Fisher–Yates), so every order is equally likely. */
export function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
