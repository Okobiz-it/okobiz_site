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
  restobiz: {
    all: ["restobiz"] as const,
    verifications: (params: Record<string, unknown>) =>
      ["restobiz", "verifications", params] as const,
    ticketsStats: () => ["restobiz", "tickets", "stats"] as const,
    tickets: (params: Record<string, unknown>) => ["restobiz", "tickets", params] as const,
    ticketRestaurants: () => ["restobiz", "tickets", "restaurants"] as const,
    ticketDetail: (id: string) => ["restobiz", "ticket", id] as const,
    chatStats: () => ["restobiz", "live-chat", "stats"] as const,
    chatSessions: (params: Record<string, unknown>) =>
      ["restobiz", "live-chat", "sessions", params] as const,
    chatThread: (id: string) => ["restobiz", "live-chat", "thread", id] as const,
    staffs: () => ["restobiz", "staffs"] as const,
    roles: () => ["restobiz", "roles"] as const,
  },
  stats: () => ["admin", "stats"] as const,
  cms: {
    blogs: () => ["cms", "blogs"] as const,
    blog: (id: string) => ["cms", "blog", id] as const,
    clients: () => ["cms", "clients"] as const,
    faqs: () => ["cms", "faqs"] as const,
    gallery: () => ["cms", "gallery"] as const,
    hero: () => ["cms", "hero"] as const,
    inquiries: () => ["cms", "inquiries"] as const,
    media: () => ["cms", "media"] as const,
    portfolio: () => ["cms", "portfolio"] as const,
    portfolioItem: (id: string) => ["cms", "portfolio", id] as const,
    products: () => ["cms", "products"] as const,
    product: (id: string) => ["cms", "product", id] as const,
    services: () => ["cms", "services"] as const,
    service: (id: string) => ["cms", "service", id] as const,
    settings: () => ["cms", "settings"] as const,
    jobs: () => ["cms", "jobs"] as const,
    job: (id: string) => ["cms", "job", id] as const,
    applications: () => ["cms", "applications"] as const,
    jobTemplates: () => ["cms", "job-templates"] as const,
  },
  crm: {
    all: ["crm"] as const,
    customers: () => ["crm", "customers"] as const,
    customer: (id: string) => ["crm", "customer", id] as const,
    salesmen: () => ["crm", "salesmen"] as const,
    meetings: () => ["crm", "meetings"] as const,
    projects: () => ["crm", "projects"] as const,
    campaigns: () => ["crm", "campaigns"] as const,
    automations: () => ["crm", "automations"] as const,
    opportunities: () => ["crm", "opportunities"] as const,
  },
  quotations: {
    all: ["quotations"] as const,
    list: (type: "quotation" | "bill") => ["quotations", "list", type] as const,
    detail: (id: string) => ["quotations", "detail", id] as const,
    defaultTerms: () => ["quotations", "default-terms"] as const,
  },
};
