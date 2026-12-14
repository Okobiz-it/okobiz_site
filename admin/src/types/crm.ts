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
  { code: "Closed Won", label: "Closed Won → Project", shortTitle: "Closed Won" },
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

export interface ContactEntry {
  id: string;
  contact_type:
    | "Primary Email"
    | "Secondary Email"
    | "Work Email"
    | "Personal Email"
    | "Primary Phone"
    | "Secondary Phone"
    | "Work Phone"
    | "Home Phone"
    | "WhatsApp"
    | "Alternative";
  channel: "email" | "phone";
  value: string;
  verified: boolean;
  is_primary: boolean;
  do_not_contact: boolean;
}

export interface AddressEntry {
  id: string;
  address_type: "Home" | "Office" | "Billing" | "Shipping" | "Branch" | "Other";
  label?: string;
  address_line_1: string;
  address_line_2?: string;
  building_name?: string;
  floor_number?: string;
  unit_number?: string;
  street?: string;
  area_locality?: string;
  village_neighborhood?: string;
  city: string;
  upazila?: string;
  district?: string;
  division_state?: string;
  postal_code?: string;
  country: string;
  latitude?: string;
  longitude?: string;
  is_primary: boolean;
  is_billing: boolean;
  is_shipping: boolean;
  verified?: boolean;
}

export interface DecisionMakerEntry {
  id: string;
  name: string;
  designation: string;
  job_title?: string;
  department: string;
  decision_making_role: "Decision Maker" | "Influencer" | "User" | "Gatekeeper";
  authority_level: "High" | "Medium" | "Low";
  purchasing_authority?: boolean;
  reporting_manager?: string;
  work_email?: string;
  work_phone?: string;
  preferred_channel: "Email" | "Phone" | "WhatsApp";
  relationship_status: "Active" | "Inactive";
  relationship_strength?: number;
  is_primary?: boolean;
  is_authorized_rep?: boolean;
  notes?: string;
}

export interface DocumentEntry {
  id: string;
  document_name: string;
  document_type: "NID" | "Trade License" | "TIN / VAT" | "Agreement" | "Invoice" | "Other";
  document_number?: string;
  document_url?: string;
  uploaded_by?: string;
  upload_date: string;
  issue_date?: string;
  expiry_date?: string;
  verification_status: "Pending" | "Verified" | "Rejected";
  confidentiality_level: "Public" | "Internal" | "Confidential" | "Restricted";
  status: "Active" | "Expired" | "Archived";
}

export interface StageHistoryEntry {
  id: string;
  from_stage: FunnelStageCode | "NEW";
  to_stage: FunnelStageCode;
  changed_at: string;
  changed_by: string;
  note?: string;
}

export interface PaymentEntry {
  id: string;
  amount: number;
  date: string;
  method: "Bank" | "bKash / Nagad" | "Cash" | "Cheque";
  note?: string;
}

export interface ResellOrderEntry {
  id: string;
  product_or_service: string;
  amount: number;
  date: string;
  salesman_name: string;
  status: "Quoted" | "Accepted" | "In Progress" | "Completed";
}

export interface CrmCustomer {
  _id?: string;
  id?: string;

  // 1. Basic Customer Information
  customer_code: string;
  customer_type: "Individual" | "Business" | "Organization" | "Household";
  customer_name: string;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  preferred_name?: string;
  legal_name?: string;
  trading_name?: string;
  salutation?: string;
  profile_photo?: string;
  company_logo?: string;
  customer_category: string;
  customer_segment?: string;
  customer_sub_segment?: string;
  customer_tier: "Standard" | "Silver" | "Gold" | "Platinum";
  customer_status: "Active" | "Inactive" | "Blocked" | "Archived";
  customer_tags: string[];
  customer_description?: string;
  customer_notes?: string;
  registration_date?: string;

  // 2. Personal Information
  date_of_birth?: string;
  gender?: string;
  nationality?: string;
  country_of_residence?: string;
  occupation?: string;
  job_title?: string;
  department?: string;
  employer?: string;
  marital_status?: string;
  preferred_language?: string;
  time_zone?: string;
  personal_website?: string;
  linkedin_profile?: string;
  facebook_profile?: string;
  instagram_profile?: string;

  // 3. Contact Information (Flat primary + Multi-contact list)
  phone: string;
  whatsapp?: string;
  email?: string;
  preferred_contact_person?: string;
  preferred_contact_method?: "Phone" | "WhatsApp" | "Email" | "SMS";
  preferred_contact_time?: string;
  preferred_contact_days?: string;
  email_verified?: boolean;
  phone_verified?: boolean;
  whatsapp_verified?: boolean;
  do_not_contact?: boolean;
  contacts: ContactEntry[];

  // 4. Multi-Address Information
  city: string;
  address?: string;
  addresses: AddressEntry[];

  // 5. Business / Organization Information
  company_name?: string;
  designation?: string;
  business_type?: "B2B" | "B2C" | "Enterprise" | "Startup";
  legal_entity_name?: string;
  company_code?: string;
  registration_number?: string;
  company_type?: string;
  ownership_type?: string;
  industry: IndustryType;
  sub_industry?: string;
  business_category?: string;
  business_description?: string;
  business_model?: string;
  website?: string;
  company_email?: string;
  company_phone?: string;
  tin_number?: string;
  vat_number?: string;
  trade_license_number?: string;
  employee_count?: number;
  employee_size_range?: string;
  annual_revenue?: string;
  number_of_branches?: number;
  headquarters_location?: string;
  operating_countries?: string;
  business_hours?: string;
  fiscal_year_start?: string;
  fiscal_year_end?: string;
  parent_company?: string;

  // 6. Decision-Makers
  decision_makers: DecisionMakerEntry[];

  // 7. Customer Acquisition
  lead_source: string;
  acquisition_channel?: string;
  referral_source?: string;
  referred_by?: string;
  campaign_name?: string;
  campaign_id?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  landing_page_url?: string;
  first_contact_date?: string;
  conversion_date?: string;
  customer_acquisition_cost?: number;
  attribution_model?: string;
  lead_score: number;

  // 8 & 9. Classification, Sales & Funnel (Prospect -> C0 -> C1 -> C2 -> C3 | UM/UC)
  funnel_stage: FunnelStageCode;
  unmatured_origin?: "C1" | "C2"; // If UM/UC: which stage they split from
  unmatured_reason?: string;
  stage_history: StageHistoryEntry[];

  // Payment Split Classification (R, Y, G)
  payment_tier_ryg: PaymentLikelihoodRYG;

  // Salespersons & Ownership
  assigned_salesman_id: string;
  assigned_salesman_name: string;
  account_manager?: string;
  sales_team?: string;
  sales_region?: string;
  sales_territory?: string;
  customer_priority?: "Low" | "Medium" | "High" | "Critical";
  software_interest: string;
  interested_services?: string;
  purchasing_frequency?: string;
  purchasing_budget?: string;
  expected_purchase_date?: string;
  buying_motivation?: string;
  competitor_info?: string;
  price_sensitivity?: "Low" | "Medium" | "High";
  requirements_notes?: string;

  // 10. Financial & Commercial Information
  credit_limit: number;
  deal_value: number;
  paid_amount: number;
  due_amount: number;
  refund_amount?: number;
  discount_received?: number;
  total_orders?: number;
  recurring_amc_monthly: number;
  preferred_currency?: string;
  preferred_payment_method?: string;
  preferred_payment_terms?: string;
  tax_category?: string;
  payment_reliability_score?: number;
  payment_status: "Unpaid" | "Partial" | "Paid" | "Recurring";
  payment_history: PaymentEntry[];
  resell_orders: ResellOrderEntry[];

  // 11, 12, 13. Preferences, Behavior & Loyalty
  preferred_products?: string;
  special_requirements?: string;
  engagement_score?: number;
  loyalty_program?: string;
  loyalty_points?: number;
  loyalty_tier?: string;
  relationship_status?: string;
  relationship_strength?: number;

  // 14. Service & Support
  support_status?: "Normal" | "Priority" | "Restricted";
  support_tier?: "Basic" | "Premium" | "Enterprise";
  open_support_tickets?: number;
  csat_score?: number;
  nps_score?: number;
  warranty_status?: string;
  active_service_agreement?: string;
  agreement_expiry_date?: string;

  // 15. Risk, Verification & Compliance
  identity_verification_status?: "Unverified" | "Pending" | "Verified";
  kyc_status?: "Not Required" | "Pending" | "Verified";
  risk_category?: "Low" | "Medium" | "High";
  fraud_risk_flag?: boolean;
  blacklist_status?: boolean;
  marketing_consent?: boolean;
  email_consent?: boolean;
  sms_consent?: boolean;
  whatsapp_consent?: boolean;
  consent_date?: string;
  privacy_notice_version?: string;

  // 16. Documents
  documents: DocumentEntry[];

  // 17. Activity Summary & Re-engagement
  total_interactions?: number;
  last_contacted_at?: string;
  last_contact_fashion?: ReengagementFashion;
  next_touch_date?: string;
  next_touch_fashion?: ReengagementFashion;
  touch_count: number;

  // 19. Industry-Specific Custom Fields (Dynamic based on industry)
  industry_fields: Record<string, string>;

  // 20. Internal System Fields (System-managed)
  record_version?: number;
  data_source?: string;
  profile_completeness?: number;
  created_by?: string;
  updated_by?: string;
  created_at: string;
  updated_at: string;
}

export type SalesRoleLevel = "Boss / Director" | "Senior Manager" | "Sales Executive";

export interface CrmSalesman {
  _id?: string;
  id?: string;
  employee_code: string;
  name: string;
  role_level: SalesRoleLevel;
  role: string;
  reports_to_id?: string;
  reports_to_name?: string;
  phone: string;
  email: string;
  specialized_industries: IndustryType[];
  monthly_target: number;
  commission_rate: number;
  territory: string;
  bio?: string;
  status: "Active" | "On Leave" | "Inactive";
  updated_at: string;
}

export interface CrmMeeting {
  _id?: string;
  id?: string;
  customer_id: string;
  customer_name: string;
  company_name?: string;
  salesman_id: string;
  salesman_name: string;
  title: string;
  meeting_type:
    | "Software Demo"
    | "Requirement Gathering"
    | "Proposal Review"
    | "Payment Follow-up"
    | "Resell / Upsell Pitch"
    | "AMC Review";
  fashion: ReengagementFashion;
  scheduled_date: string;
  scheduled_time: string;
  location_or_link: string;
  status: "Scheduled" | "Completed" | "Rescheduled" | "Cancelled";
  outcome_notes?: string;
  created_at: string;
}

export interface CrmCampaign {
  _id?: string;
  id?: string;
  name: string;
  software_product: string;
  offer_summary: string;
  fashion: ReengagementFashion | "Social Media Ads" | "Email + WhatsApp Blast";
  target_stages: FunnelStageCode[];
  target_ryg?: PaymentLikelihoodRYG[];
  target_industries: IndustryType[];
  start_date: string;
  end_date: string;
  budget: number;
  reached_count: number;
  converted_count: number;
  owner_salesman_name: string;
  status: "Active" | "Scheduled" | "Completed" | "Paused";
  created_at: string;
}

export interface CrmAutomationJob {
  _id?: string;
  job_number: number;
  category:
    | "Lead Management"
    | "Sales"
    | "Client & Project Management"
    | "Finance"
    | "Customer Support & Retention";
  name: string;
  trigger_description: string;
  action_description: string;
  is_enabled: boolean;
  run_count: number;
  last_run_at?: string;
  last_run_summary?: string;
}

export interface OpportunityFollowUp {
  id: string;
  date: string;
  fashion: ReengagementFashion;
  note: string;
  by: string;
}

export interface CrmOpportunity {
  _id?: string;
  id?: string;
  opportunity_code: string;
  title: string;
  customer_id: string;
  customer_name: string;
  company_name?: string;
  stage: OpportunityStageCode;
  salesperson_id: string;
  salesperson_name: string;
  estimated_value: number;
  closing_date: string;
  requirements?: string;
  follow_ups: OpportunityFollowUp[];
  project_id?: string;
  created_at: string;
  updated_at: string;
}

export interface CrmProject {
  _id?: string;
  id?: string;
  project_code: string;
  project_name: string;
  customer_id: string;
  customer_name: string;
  company_name?: string;
  opportunity_id: string;
  opportunity_code: string;
  delivery_stage: ProjectDeliveryStage;
  salesperson_name: string;
  project_value: number;
  start_date: string;
  target_delivery_date?: string;
  assigned_team: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}
