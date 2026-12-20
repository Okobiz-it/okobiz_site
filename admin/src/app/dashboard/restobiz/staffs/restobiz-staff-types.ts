export interface RestobizRoleItem {
  _id: string;
  name: string;
  description?: string;
  permissions: string[];
  is_system?: boolean;
}

export interface RestobizStaffRecord {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  department?: string;
  permissions: string[];
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export const RESTOBIZ_PERMISSION_GROUPS: Array<{
  category: string;
  items: Array<{ key: string; label: string; description: string }>;
}> = [
  {
    category: "Module Access Codes (Sidebar & Pages)",
    items: [
      { key: "overview", label: "Overview", description: "Access the platform dashboard, KPIs, and summary metrics." },
      { key: "verifications", label: "Pending Approvals", description: "Review pending restaurant registrations and KYC documents." },
      { key: "businesses", label: "Restaurants Directory", description: "View and manage registered restaurant tenant accounts." },
      { key: "quotations", label: "Quotations", description: "Access the quotations module and view saved quotes." },
      { key: "notices", label: "Notices", description: "Access announcements and notices sent to restaurants." },
      { key: "sms", label: "SMS", description: "Access SMS broadcasting and delivery logs module." },
      { key: "staff", label: "Staff Management", description: "Access platform staff accounts and permissions." },
      { key: "demo-accounts", label: "Demo Accounts", description: "View and manage trial and demo restaurant accounts." },
      { key: "plans", label: "Subscription Plans", description: "View and configure SaaS pricing tiers and plans." },
      { key: "live-chat", label: "Live Chat", description: "Respond to real-time website visitor enquiries." },
      { key: "support-tickets", label: "Support Tickets", description: "Triage, reply to, and resolve tenant support tickets." },
      { key: "settings", label: "Platform Settings", description: "Manage global platform configuration and preferences." },
    ],
  },
  {
    category: "Restaurants & Verifications",
    items: [
      { key: "restaurants.view", label: "View Restaurants", description: "Inspect restaurant profiles, KYC docs, and statuses." },
      { key: "restaurants.approve", label: "Approve Restaurants", description: "Approve pending restaurant applications and activate access." },
      { key: "restaurants.reject", label: "Reject Restaurants", description: "Reject pending applications with a rejection reason." },
      { key: "restaurants.suspend", label: "Suspend Restaurants", description: "Temporarily suspend active restaurant accounts." },
    ],
  },
  {
    category: "Billing & Plans",
    items: [
      { key: "billing.view", label: "View Billing", description: "View tenant invoices, payments, and subscription history." },
      { key: "billing.plans", label: "Manage Plans", description: "Create, edit, and update subscription plan pricing." },
      { key: "billing.ledger", label: "View Ledger", description: "Inspect platform financial ledger and transaction logs." },
    ],
  },
  {
    category: "SMS Management",
    items: [
      { key: "sms.send_sms", label: "Send SMS", description: "Send bulk or individual SMS messages to tenants." },
      { key: "sms.gateway_settings", label: "SMS Gateway Settings", description: "Configure SMS provider credentials and routing." },
      { key: "sms.logs", label: "SMS Logs", description: "View sent SMS delivery history and status reports." },
    ],
  },
  {
    category: "Notices",
    items: [
      { key: "notices.create", label: "Create Notices", description: "Draft and publish new platform notices to restaurants." },
      { key: "notices.edit", label: "Edit Notices", description: "Modify existing notice content and target audiences." },
      { key: "notices.delete", label: "Delete Notices", description: "Remove published or draft notices from the platform." },
    ],
  },
  {
    category: "Quotations",
    items: [
      { key: "quotations.create", label: "Create Quotations", description: "Generate new price quotations for prospective clients." },
      { key: "quotations.print", label: "Print Quotations", description: "Print and download PDF copies of quotations." },
      { key: "quotations.email", label: "Email Quotations", description: "Send quotation PDFs directly to customers via email." },
    ],
  },
  {
    category: "Staff Governance",
    items: [
      { key: "staff.create", label: "Create Staff", description: "Create new platform staff accounts and assign access." },
      { key: "staff.edit", label: "Edit Staff", description: "Update staff profiles, roles, passwords, and permissions." },
      { key: "staff.delete", label: "Delete Staff", description: "Permanently remove staff accounts from the platform." },
    ],
  },
];

export const ALL_RESTOBIZ_PERMISSIONS = RESTOBIZ_PERMISSION_GROUPS.flatMap((g) => g.items);

export const RESTOBIZ_PERMISSION_LABEL_MAP = new Map(
  ALL_RESTOBIZ_PERMISSIONS.map((item) => [item.key, item.label])
);

export function getEffectiveRestobizPermissions(
  staff: RestobizStaffRecord,
  roles: RestobizRoleItem[]
): { permissions: string[]; isInherited: boolean } {
  if (Array.isArray(staff.permissions) && staff.permissions.length > 0) {
    return { permissions: [...staff.permissions], isInherited: false };
  }
  if (!staff.role || staff.role === "CUSTOM_STAFF") {
    return { permissions: [], isInherited: false };
  }
  const matchedRole = roles.find((r) => r.name === staff.role);
  if (matchedRole && Array.isArray(matchedRole.permissions) && matchedRole.permissions.length > 0) {
    return { permissions: [...matchedRole.permissions], isInherited: true };
  }
  return { permissions: [], isInherited: true };
}

export function generateStrongPassword(length = 12): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$!";
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}
