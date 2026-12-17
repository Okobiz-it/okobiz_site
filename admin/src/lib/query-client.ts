export async function apiJson<T = any>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init);
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json?.success === false) {
    throw new Error(json?.message || json?.error || `Request failed (${res.status})`);
  }
  return json as T;
}

export const queryKeys = {
  bizpharma: {
    all: ["bizpharma"] as const,
    verifications: (params: Record<string, unknown>) =>
      ["bizpharma", "verifications", params] as const,
    verificationDetail: (id: string) => ["bizpharma", "verification", id] as const,
    renewals: () => ["bizpharma", "renewals"] as const,
    tickets: (params: Record<string, unknown>) => ["bizpharma", "tickets", params] as const,
    ticketDetail: (id: string | number) => ["bizpharma", "ticket", String(id)] as const,
    chatSessions: (params: Record<string, unknown>) =>
      ["bizpharma", "live-chat", "sessions", params] as const,
    chatThread: (id: string | number) => ["bizpharma", "live-chat", "thread", String(id)] as const,
    staffs: () => ["bizpharma", "staffs"] as const,
    roles: () => ["bizpharma", "roles"] as const,
    permissions: () => ["bizpharma", "permissions"] as const,
  },
  bizpos: {
    all: ["bizpos"] as const,
    verifications: (params: Record<string, unknown>) =>
      ["bizpos", "verifications", params] as const,
    verificationsCounts: () => ["bizpos", "verifications", "counts"] as const,
    tickets: (params: Record<string, unknown>) => ["bizpos", "tickets", params] as const,
    ticketDetail: (id: string | number) => ["bizpos", "ticket", String(id)] as const,
    chatSessions: (params: Record<string, unknown>) =>
      ["bizpos", "live-chat", "sessions", params] as const,
    chatThread: (id: string | number) => ["bizpos", "live-chat", "thread", String(id)] as const,
    staffs: () => ["bizpos", "staffs"] as const,
    roles: () => ["bizpos", "roles"] as const,
  },
};
