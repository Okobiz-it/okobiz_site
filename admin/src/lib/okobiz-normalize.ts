export function extractOkobizList<T = Record<string, unknown>>(
  payload: unknown,
  candidateKeys: string[] = ["items", "data", "results", "notices", "tickets", "sessions", "businesses"]
): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (!payload || typeof payload !== "object") return [];

  const obj = payload as Record<string, unknown>;
  for (const key of candidateKeys) {
    const val = obj[key];
    if (Array.isArray(val)) return val as T[];
    if (val && typeof val === "object") {
      const nested = val as Record<string, unknown>;
      for (const nestedKey of candidateKeys) {
        if (Array.isArray(nested[nestedKey])) {
          return nested[nestedKey] as T[];
        }
      }
    }
  }
  return [];
}

export function extractOkobizItem<T = Record<string, unknown>>(
  payload: unknown,
  candidateKeys: string[] = ["notice", "ticket", "session", "data", "item"]
): T | null {
  if (!payload || typeof payload !== "object") return null;
  const obj = payload as Record<string, unknown>;
  for (const key of candidateKeys) {
    const val = obj[key];
    if (val && typeof val === "object" && !Array.isArray(val)) {
      return val as T;
    }
  }
  return obj as T;
}
