export type FunnelStageCode =
  | "Suspect"
  | "Prospect"
  | "C0"
  | "C1"
  | "C2"
  | "C3"
  | "Lost"
  | "Fraud"
  | "UM";

export type OpportunityStageCode =
  | "Suspect"
  | "Prospect"
  | "C0"
  | "C1"
  | "C2"
  | "C3"
  | "Closed Won"
  | "Lost"
  | "Fraud";

export type ProjectDeliveryStage =
  | "Kickoff & Onboarding"
  | "UI/UX & Architecture"
  | "Development"
  | "QA & Testing"
  | "Deployed / Live"
  | "Completed";

export const PROJECT_DELIVERY_STAGES: ProjectDeliveryStage[] = [
  "Kickoff & Onboarding",
  "UI/UX & Architecture",
  "Development",
  "QA & Testing",
  "Deployed / Live",
  "Completed",
];

export const OPPORTUNITY_STAGES: {
  code: OpportunityStageCode;
  label: string;
  shortTitle: string;
}[] = [
  { code: "Suspect", label: "Suspect — Initial Lead", shortTitle: "Suspect" },
  { code: "Prospect", label: "Prospect — Qualified Lead", shortTitle: "Prospect" },
  { code: "C0", label: "C0 — Talked, Not Confirmed", shortTitle: "C0: Talked" },
  { code: "C1", label: "C1 — Deal Accepted (৳0 Paid)", shortTitle: "C1: Accepted" },
  { code: "C2", label: "C2 — Advance Paid", shortTitle: "C2: Advance" },
  { code: "C3", label: "C3 — Job Finished & Paid", shortTitle: "C3: Finished" },
  { code: "Closed Won", label: "Closed Won â†’ Project", shortTitle: "Closed Won" },
  { code: "Lost", label: "Lost", shortTitle: "Lost" },
  { code: "Fraud", label: "Fraud", shortTitle: "Fraud" },
];

export type PaymentLikelihoodRYG = "R" | "Y" | "G";

export const PAYMENT_RYG_META: Record<
  PaymentLikelihoodRYG,
  { code: PaymentLikelihoodRYG; label: string; description: string; badgeClass: string }
> = {
  G: {
    code: "G",
    label: "G — Definite This Month",
    description: "Customer will definitely pay in this current month",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300",
  },
  Y: {
    code: "Y",
    label: "Y — Uncertain This Month",
    description: "Unsure whether customer can pay in this current month",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
  },
  R: {
    code: "R",
    label: "R — Cannot Pay This Month",
    description: "Customer cannot pay in this current month",
    badgeClass: "bg-red-100 text-red-800 border-red-300",
  },
};

export const FUNNEL_STAGES: {
  code: FunnelStageCode;
  label: string;
  shortTitle: string;
  description: string;
  color: string;
}[] = [
  {
    code: "Suspect",
    label: "Suspect — Raw Lead",
    shortTitle: "Suspect",
    description: "Initial suspect lead entered via form or CSV import",
    color: "bg-slate-100 text-slate-700 border-slate-300",
  },
  {
    code: "Prospect",
    label: "Prospect — Incoming Lead",
    shortTitle: "Prospect",
    description: "Potential lead identified for outreach",
    color: "bg-sky-100 text-sky-700 border-sky-300",
  },
  {
    code: "C0",
    label: "C0 — Talked, Not Confirmed",
    shortTitle: "C0: Talked",
    description: "Talked with customer, but nothing confirmed yet",
    color: "bg-cyan-100 text-cyan-800 border-cyan-300",
  },
  {
    code: "C1",
    label: "C1 — Deal Accepted, No Payment",
    shortTitle: "C1: Accepted (৳0)",
    description: "Everything perfect & customer accepted deal, but has not paid anything yet",
    color: "bg-blue-100 text-blue-800 border-blue-300",
  },
  {
    code: "C2",
    label: "C2 — Advance Paid",
    shortTitle: "C2: Advance Paid",
    description: "Customer has paid some advance payment; project in progress",
    color: "bg-indigo-100 text-indigo-800 border-indigo-300",
  },
  {
    code: "C3",
    label: "C3 — Job Finished & Paid",
    shortTitle: "C3: Finished & Paid",
    description: "Job finished & full payment taken (eligible for Resell / Upsell)",
    color: "bg-emerald-100 text-emerald-800 border-emerald-300",
  },
  {
    code: "Lost",
    label: "Lost — Deal Lost",
    shortTitle: "Lost",
    description: "Customer declined or went with competitor",
    color: "bg-orange-100 text-orange-800 border-orange-300",
  },
  {
    code: "Fraud",
    label: "Fraud — Flagged / Blocked",
    shortTitle: "Fraud",
    description: "Flagged as fake, spam, or fraudulent lead",
    color: "bg-red-100 text-red-800 border-red-300",
  },
  {
    code: "UM",
    label: "UM / UC — Unmatured (Split from C1/C2)",
    shortTitle: "UM/UC: Unmatured",
    description: "Unmatured customers who split out from C1 or C2",
    color: "bg-rose-100 text-rose-800 border-rose-300",
  },
];

export type IndustryType =
  | "Software & SaaS"
  | "Retail & E-commerce"
  | "Manufacturing & Distribution"
  | "Real Estate"
  | "Healthcare"
  | "Education"
  | "Hospitality & Tourism"
  | "Automotive"
  | "Banking & Financial Services"
  | "Corporate & Other";

export type ReengagementFashion =
  | "WhatsApp Demo"
  | "Phone Check-in"
  | "On-site Meeting"
  | "Resell / Upsell Pitch"
  | "AMC / Maintenance Review"
  | "Payment Follow-up"
  | "Promotional Offer"
  | "Email Case Study";

