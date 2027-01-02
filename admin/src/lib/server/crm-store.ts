import fs from "fs";
import path from "path";
import {
  CrmCustomer,
  CrmSalesman,
  CrmMeeting,
  CrmCampaign,
  CrmAutomationJob,
  CrmOpportunity,
  CrmProject,
} from "@/types/crm";
import { DEFAULT_AUTOMATION_JOBS } from "../seeds/crm-default-customers";
import { DEFAULT_CRM_STORE } from "../seeds/crm-default-store";

export { DEFAULT_AUTOMATION_JOBS, DEFAULT_CRM_STORE };

const CRM_DATA_FILE = fs.existsSync(path.join(process.cwd(), "data"))
  ? path.join(process.cwd(), "data", "crm_v3_store.json")
  : fs.existsSync(path.join(process.cwd(), "admin", "data"))
  ? path.join(process.cwd(), "admin", "data", "crm_v3_store.json")
  : path.join(process.cwd(), "data", "crm_v3_store.json");

export interface CrmStoreSchema {
  customers: CrmCustomer[];
  salesmen: CrmSalesman[];
  meetings: CrmMeeting[];
  campaigns: CrmCampaign[];
  automations: CrmAutomationJob[];
  opportunities: CrmOpportunity[];
  projects: CrmProject[];
}


export function getCrmStore(): CrmStoreSchema {
  try {
    if (!fs.existsSync(CRM_DATA_FILE)) {
      const dir = path.dirname(CRM_DATA_FILE);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(CRM_DATA_FILE, JSON.stringify(DEFAULT_CRM_STORE, null, 2), "utf8");
      return JSON.parse(JSON.stringify(DEFAULT_CRM_STORE));
    }
    const raw = fs.readFileSync(CRM_DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return {
      customers: Array.isArray(parsed.customers) ? parsed.customers : [],
      salesmen: Array.isArray(parsed.salesmen) ? parsed.salesmen : DEFAULT_CRM_STORE.salesmen,
      meetings: Array.isArray(parsed.meetings) ? parsed.meetings : [],
      campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : [],
      automations: Array.isArray(parsed.automations) && parsed.automations.length > 0 ? parsed.automations : DEFAULT_AUTOMATION_JOBS,
      opportunities: Array.isArray(parsed.opportunities) ? parsed.opportunities : DEFAULT_CRM_STORE.opportunities,
      projects: Array.isArray(parsed.projects) ? parsed.projects : DEFAULT_CRM_STORE.projects,
    };
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_CRM_STORE));
  }
}

export function saveCrmStore(data: CrmStoreSchema) {
  try {
    const dir = path.dirname(CRM_DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(CRM_DATA_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Read-only filesystem on Vercel serverless — MongoDB persists live state
  }
}
