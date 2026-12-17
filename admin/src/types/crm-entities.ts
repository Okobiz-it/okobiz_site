import type { FunnelStageCode, OpportunityStageCode, PaymentLikelihoodRYG, ProjectDeliveryStage, IndustryType, ReengagementFashion } from "./crm-stages";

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
