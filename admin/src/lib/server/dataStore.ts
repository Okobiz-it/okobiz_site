import fs from "fs";
import path from "path";
import { createSlug } from "../utils/slug";
import type { DataStoreSchema } from "./dataStoreSchema";
import { DEFAULT_STORE_PART1 } from "../seeds/defaultStorePart1";
import { DEFAULT_STORE_SERVICES } from "../seeds/defaultStoreServices";
import { DEFAULT_STORE_PRODUCTS } from "../seeds/defaultStoreProducts";
import { DEFAULT_STORE_REST } from "../seeds/defaultStoreRest";

export type { DataStoreSchema };

const DATA_FILE = fs.existsSync(path.join(process.cwd(), "data", "admin_store.json"))
  ? path.join(process.cwd(), "data", "admin_store.json")
  : fs.existsSync(path.join(process.cwd(), "admin", "data", "admin_store.json"))
  ? path.join(process.cwd(), "admin", "data", "admin_store.json")
  : path.join(process.cwd(), "data", "admin_store.json");


const DEFAULT_STORE: DataStoreSchema = {
  ...DEFAULT_STORE_PART1,
  ...DEFAULT_STORE_SERVICES,
  ...DEFAULT_STORE_PRODUCTS,
  ...DEFAULT_STORE_REST,
};

function ensureStoreExists() {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_STORE, null, 2), "utf8");
    }
  } catch (err) {
    // Read-only filesystem on serverless environments (Vercel)
  }
}

export function getDataStore(): DataStoreSchema {
  ensureStoreExists();
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    const store = JSON.parse(raw);
    if (!store.settings) {
      store.settings = { ...DEFAULT_STORE.settings };
    } else if (!store.settings.portfolioPdf) {
      store.settings.portfolioPdf = { ...DEFAULT_STORE.settings.portfolioPdf };
    }
    if (!store.services || !Array.isArray(store.services) || store.services.length < 6) {
      store.services = [...DEFAULT_STORE.services];
      try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), "utf8");
      } catch (e) {}
    }
    if (!store.products || !Array.isArray(store.products) || store.products.length === 0) {
      store.products = [...(DEFAULT_STORE.products || [])];
      try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), "utf8");
      } catch (e) {}
    }
    if (!store.jobs || !Array.isArray(store.jobs) || store.jobs.length === 0) {
      store.jobs = [...(DEFAULT_STORE.jobs || [])];
      try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), "utf8");
      } catch (e) {}
    }
    if (!store.jobApplications || !Array.isArray(store.jobApplications)) {
      store.jobApplications = [...(DEFAULT_STORE.jobApplications || [])];
      try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), "utf8");
      } catch (e) {}
    }
    if (!store.emailTemplates || !Array.isArray(store.emailTemplates) || store.emailTemplates.length === 0) {
      store.emailTemplates = [...(DEFAULT_STORE.emailTemplates || [])];
      try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), "utf8");
      } catch (e) {}
    }
    // Ensure blogs have slugs
    if (store.blogs && Array.isArray(store.blogs)) {
      store.blogs.forEach((b: any) => {
        if (!b.slug) b.slug = createSlug(b.title || "blog-post");
      });
    }
    // Ensure services have pricingPlans and no priceRange
    if (store.services && Array.isArray(store.services)) {
      store.services.forEach((srv: any) => {
        delete srv.priceRange;
        if (!srv.slug) srv.slug = createSlug(srv.title);
        if (!srv.pricingPlans || !Array.isArray(srv.pricingPlans)) {
          srv.pricingPlans = [];
        }
      });
    }
    // Ensure themes have slugs
    if (store.themes && Array.isArray(store.themes)) {
      store.themes.forEach((thm: any) => {
        if (!thm.slug) thm.slug = createSlug(thm.websiteTitle || "project");
      });
    }
    // Ensure products have clean slugs
    if (store.products && Array.isArray(store.products)) {
      store.products.forEach((prod: any) => {
        if (!prod.slug || prod.slug.startsWith("prod-")) {
          prod.slug = createSlug(prod.title || "product");
        }
      });
    }
    if (!store.quotations || !Array.isArray(store.quotations)) {
      store.quotations = [];
    }
    return store;
  } catch (err) {
    return DEFAULT_STORE;
  }
}

export function saveDatastore(data: DataStoreSchema) {
  try {
    ensureStoreExists();
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    // Read-only filesystem on serverless cloud platforms (Vercel)
    // Live data is safely persisted in MongoDB Atlas
  }
}
