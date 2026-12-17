import { PricingPlan } from "../data/mockData";
import { createSlug } from "./slug";
import { apiFetch, isDynamicBailout } from "./api";

export interface AmenityClientItem {
  id: string;
  title: string;
  tagline?: string;
  description: string;
  image?: string;
  features: string[];
  pricingPlans: PricingPlan[];
  techStack?: string[];
}

export interface AdMediaHighlightItem {
  title: string;
  category: string;
  videoUrl?: string;
  thumbnail?: string;
  description?: string;
}

export interface EventHighlightItem {
  title: string;
  type: string;
  image?: string;
  description?: string;
}

export interface ServiceClientItem {
  _id: string;
  title: string;
  slug: string;
  isActive?: boolean;
  image?: string;
  thumbnail?: string;
  bannerImage?: string;
  bannerSubtitle?: string;
  mediaType?: "image" | "video";
  images?: string[];
  video?: string;
  videoThumbnail?: string;
  shortDesc: string;
  fullDesc: string;
  features: string[];
  whyChooseUs?: Array<{ _id?: string; title: string; desc: string }>;
  techStack?: string[];
  pricingPlans?: PricingPlan[];
  amenities?: AmenityClientItem[];
  adMediaHighlights?: AdMediaHighlightItem[];
  eventHighlights?: EventHighlightItem[];
  order?: number;
}

export async function getServices(): Promise<ServiceClientItem[]> {
  try {
    const res = await apiFetch(`/api/services`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const json = await res.json();
    if (json.success && Array.isArray(json.data) && json.data.length > 0) {
      return json.data.map((s: any) => ({
        ...s,
        slug: s.slug || createSlug(s.title)
      }));
    }
    return [];
  } catch (err: any) {
    if (isDynamicBailout(err)) throw err;
    console.warn("Failed to fetch services from API:", err?.message || err);
    throw err;
  }
}

export async function getServiceBySlug(slug: string): Promise<ServiceClientItem | null> {
  try {
    const res = await apiFetch(`/api/services?slug=${encodeURIComponent(slug)}`, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        return {
          ...json.data,
          slug: json.data.slug || createSlug(json.data.title)
        };
      }
    }
  } catch {}

  const all = await getServices();
  const cleanSlug = slug.toLowerCase();
  const match = all.find(
    s =>
      (s.slug && s.slug.toLowerCase() === cleanSlug) ||
      createSlug(s.title) === cleanSlug ||
      s._id === slug ||
      s.slug === `${slug}-service` ||
      slug === `${s.slug}-service`
  );
  return match || null;
}

export function getServiceWhatsAppUrl(serviceTitle: string, customNumber?: string, planName?: string): string {
  const cleanNumber = (customNumber || "8801973590937").replace(/[^0-9]/g, "");
  const text = planName
    ? `Hello okobiz, I am interested in hiring your team for the "${planName}" package of "${serviceTitle}". Please share onboarding details and a quote.`
    : `Hello okobiz, I am interested in hiring your team for "${serviceTitle}". Please share project timelines and consultation details.`;
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`;
}

export interface JobItem {
  _id: string;
  title: string;
  slug: string;
  department: string;
  employmentType: string;
  workplaceType: string;
  location: string;
  experience: string;
  salary: string;
  vacancies: number;
  deadline: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  status: "active" | "closed";
  order: number;
  createdAt: string;
}

export async function getJobs(): Promise<JobItem[]> {
  try {
    const res = await apiFetch(`/api/jobs?active=true`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const json = await res.json();
    if (json.success && Array.isArray(json.data)) {
      return json.data.map((j: any) => ({
        ...j,
        slug: j.slug || createSlug(j.title)
      }));
    }
    return [];
  } catch (err: any) {
    if (isDynamicBailout(err)) throw err;
    console.warn("Failed to fetch jobs from API:", err?.message || err);
    throw err;
  }
}

export async function getJobBySlug(slug: string): Promise<JobItem | null> {
  try {
    const res = await apiFetch(`/api/jobs?slug=${encodeURIComponent(slug)}`, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        return {
          ...json.data,
          slug: json.data.slug || createSlug(json.data.title)
        };
      }
    }
  } catch (err: any) {
    if (isDynamicBailout(err)) throw err;
    console.warn("Failed to fetch job by slug from API:", err?.message || err);
  }

  const allJobs = await getJobs();
  const lower = slug.toLowerCase();
  const match = allJobs.find(
    (j) => (j.slug && j.slug.toLowerCase() === lower) || j._id === slug
  );
  return match || null;
}

export async function applyForJob(payload: {
  jobId: string;
  jobTitle?: string;
  name: string;
  email: string;
  phone: string;
  portfolioUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  resumeUrl: string;
  coverNote?: string;
  experienceYears?: string;
  currentCompany?: string;
  expectedSalary?: string;
  noticePeriod?: string;
}): Promise<{ success: boolean; message: string }> {
  try {
    const res = await apiFetch(`/api/applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    return json;
  } catch (err: any) {
    return { success: false, message: err?.message || "Failed to submit application." };
  }
}
