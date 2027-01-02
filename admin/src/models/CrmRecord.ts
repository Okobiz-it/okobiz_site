import mongoose, { Schema, Document } from "mongoose";

const CrmCustomerSchema = new Schema(
  {
    _id: { type: String },
    customer_code: { type: String, required: true, unique: true },
    customer_name: { type: String, required: true },
    funnel_stage: { type: String, default: "Prospect" },
    payment_tier_ryg: { type: String, default: "Y" },
    industry: { type: String, default: "Software & SaaS" },
    assigned_salesman_id: { type: String, default: "" },
    assigned_salesman_name: { type: String, default: "Unassigned" },
    deal_value: { type: Number, default: 0 },
    paid_amount: { type: Number, default: 0 },
    due_amount: { type: Number, default: 0 },
    created_at: { type: String },
    updated_at: { type: String },
  },
  { _id: false, strict: false }
);

const CrmSalesmanSchema = new Schema(
  {
    _id: { type: String },
    employee_code: { type: String, required: true },
    name: { type: String, required: true },
    role_level: { type: String, default: "Sales Executive" },
    role: { type: String, default: "Sales Executive" },
    reports_to_id: { type: String, default: "" },
    reports_to_name: { type: String, default: "" },
    updated_at: { type: String },
  },
  { _id: false, strict: false }
);

const CrmMeetingSchema = new Schema(
  {
    _id: { type: String },
    customer_id: { type: String, required: true },
    title: { type: String, required: true },
    scheduled_date: { type: String, required: true },
    status: { type: String, default: "Scheduled" },
  },
  { _id: false, strict: false }
);

const CrmCampaignSchema = new Schema(
  {
    _id: { type: String },
    name: { type: String, required: true },
    status: { type: String, default: "Active" },
  },
  { _id: false, strict: false }
);

const CrmAutomationJobSchema = new Schema(
  {
    _id: { type: String },
    job_number: { type: Number, required: true },
    name: { type: String, required: true },
    is_enabled: { type: Boolean, default: true },
  },
  { _id: false, strict: false }
);

const CrmOpportunitySchema = new Schema(
  {
    _id: { type: String },
    opportunity_code: { type: String, required: true },
    title: { type: String, required: true },
    customer_id: { type: String, required: true },
    customer_name: { type: String, default: "" },
    stage: { type: String, default: "Suspect" },
    salesperson_id: { type: String, default: "" },
    salesperson_name: { type: String, default: "" },
    estimated_value: { type: Number, default: 0 },
    closing_date: { type: String, default: "" },
    project_id: { type: String, default: "" },
    created_at: { type: String },
    updated_at: { type: String },
  },
  { _id: false, strict: false }
);

const CrmProjectSchema = new Schema(
  {
    _id: { type: String },
    project_code: { type: String, required: true },
    project_name: { type: String, required: true },
    customer_id: { type: String, required: true },
    opportunity_id: { type: String, required: true },
    delivery_stage: { type: String, default: "Kickoff & Onboarding" },
    created_at: { type: String },
    updated_at: { type: String },
  },
  { _id: false, strict: false }
);

CrmCustomerSchema.index({ funnel_stage: 1, created_at: -1 });
CrmCustomerSchema.index({ assigned_salesman_id: 1 });
CrmCustomerSchema.index({ payment_tier_ryg: 1 });
CrmCustomerSchema.index({ created_at: -1 });

CrmMeetingSchema.index({ customer_id: 1, scheduled_date: -1 });

CrmOpportunitySchema.index({ customer_id: 1 });
CrmOpportunitySchema.index({ salesperson_id: 1 });
CrmOpportunitySchema.index({ stage: 1, created_at: -1 });
CrmOpportunitySchema.index({ created_at: -1 });

CrmProjectSchema.index({ customer_id: 1 });
CrmProjectSchema.index({ opportunity_id: 1 });
CrmProjectSchema.index({ created_at: -1 });

export const CrmCustomerModel =
  (mongoose.models.CrmCustomer as mongoose.Model<Document>) ||
  mongoose.model<Document>("CrmCustomer", CrmCustomerSchema);

export const CrmSalesmanModel =
  (mongoose.models.CrmSalesman as mongoose.Model<Document>) ||
  mongoose.model<Document>("CrmSalesman", CrmSalesmanSchema);

export const CrmMeetingModel =
  (mongoose.models.CrmMeeting as mongoose.Model<Document>) ||
  mongoose.model<Document>("CrmMeeting", CrmMeetingSchema);

export const CrmCampaignModel =
  (mongoose.models.CrmCampaign as mongoose.Model<Document>) ||
  mongoose.model<Document>("CrmCampaign", CrmCampaignSchema);

export const CrmAutomationJobModel =
  (mongoose.models.CrmAutomationJob as mongoose.Model<Document>) ||
  mongoose.model<Document>("CrmAutomationJob", CrmAutomationJobSchema);

export const CrmOpportunityModel =
  (mongoose.models.CrmOpportunity as mongoose.Model<Document>) ||
  mongoose.model<Document>("CrmOpportunity", CrmOpportunitySchema);

export const CrmProjectModel =
  (mongoose.models.CrmProject as mongoose.Model<Document>) ||
  mongoose.model<Document>("CrmProject", CrmProjectSchema);
