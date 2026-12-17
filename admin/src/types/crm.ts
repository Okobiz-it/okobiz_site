export * from "./crm-stages";
export * from "./crm-entities";
import type {
  FunnelStageCode,
  PaymentLikelihoodRYG,
  IndustryType,
  ReengagementFashion,
} from "./crm-stages";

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

