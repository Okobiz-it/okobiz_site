"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/utils/query-client";
import Link from "next/link";
import {
  Package,
  ArrowLeft,
  Save,
  Loader2,
  Layers,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { isYouTubeUrl } from "@/lib/utils/youtube";
import { ProductFormState, DEFAULT_PRODUCT_FORM } from "./types";
import RichTextEditor from "@/components/RichTextEditor";
import TechnologyIconPicker from "@/components/TechnologyIconPicker";
import { createSlug } from "@/lib/utils/slug";
import { toast } from "@/lib/utils/toast";
import { Textarea } from "@/components/ui/textarea";
import { getClientLink } from "@/lib/utils/clientUrl";
import { buildProductPayload } from "./productPayload";
import { ProductPricingSection } from "./ProductPricingSection";
import { ProductReviewsSection } from "./ProductReviewsSection";
import { ProductSidebarSection } from "./ProductSidebarSection";

interface ProductFormProps {
  initialData?: any;
  isEdit?: boolean;
}

export function ProductForm({ initialData, isEdit = false }: ProductFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<ProductFormState>(DEFAULT_PRODUCT_FORM);
  const [saving, setSaving] = useState(false);
  const [slugError, setSlugError] = useState("");
  const [productsList, setProductsList] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((d) => {
        if (d.success && Array.isArray(d.data)) {
          setProductsList(d.data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (initialData) {
      const isYt = isYouTubeUrl(initialData.video);
      const predefinedCategories = ["SaaS & ERP", "Healthcare & Pharmacy", "Restaurant & Food", "Retail & Supermarket", "Education & School", "Accounting & Billing"];
      const isKnown = predefinedCategories.includes(initialData.category);
      const initCat = initialData.category === "Custom" || !isKnown ? "Custom" : initialData.category;
      const initCustomCat = !isKnown && initialData.category !== "Custom" ? (initialData.category || "") : (initialData.customCategory || "");

      setForm({
        title: initialData.title || "",
        slug: initialData.slug || initialData._id || "",
        tagline: initialData.tagline || "",
        category: initCat || "SaaS & ERP",
        customCategory: initCustomCat,
        mediaType: initialData.mediaType || (initialData.video ? "video" : "image"),
        thumbnail: initialData.thumbnail || initialData.images?.[0] || "",
        images: Array.isArray(initialData.images) ? initialData.images : [],
        video: isYt ? "" : initialData.video || "",
        videoThumbnail: initialData.videoThumbnail || "",
        youtubeUrl: isYt ? initialData.video : "",
        liveUrl: initialData.liveUrl || "",
        whatsappNumber: initialData.whatsappNumber || "+8801973590937",
        popularBadge: Boolean(initialData.popularBadge),
        featuredBadge: Boolean(initialData.featuredBadge),
        order: initialData.order || 1,
        status: initialData.status || "active",
        description: initialData.description || "",
        featuresText: Array.isArray(initialData.features) ? initialData.features.join("\n") : "",
        techStack: Array.isArray(initialData.techStack) && initialData.techStack.length > 0
          ? initialData.techStack
          : (DEFAULT_PRODUCT_FORM.techStack || ["Next.js", "React", "Node.js", "PostgreSQL", "Tailwind CSS"]),
        pricingPlans: Array.isArray(initialData.pricingPlans)
          ? initialData.pricingPlans.map((p: any) => ({
              name: p.name || "",
              price: p.price || 0,
              discountPrice: p.discountPrice || 0,
              period: p.period || "/month",
              badge: p.badge || "",
              description: p.description || "",
              featuresText: Array.isArray(p.features) ? p.features.join("\n") : "",
              isPopular: Boolean(p.isPopular),
            }))
          : [],
        reviews: Array.isArray(initialData.reviews)
          ? initialData.reviews.map((r: any) => ({
              name: r.name || "",
              designation: r.designation || "",
              company: r.company || "",
              location: r.location || "",
              rating: r.rating || 5,
              comment: r.comment || "",
              tag: r.tag || "",
            }))
          : [],
      });
    }
  }, [initialData]);

  const validateSlug = (slugVal: string, currentId?: string): boolean => {
    const clean = slugVal
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
    if (!clean) {
      setSlugError("Page slug cannot be empty.");
      return false;
    }
    const taken = productsList.some(
      (p) =>
        (currentId ? p._id !== currentId : true) &&
        ((p.slug && p.slug.toLowerCase() === clean) ||
          (p._id && p._id.toLowerCase() === clean))
    );
    if (taken) {
      setSlugError(`The slug "/products/${clean}" is already in use by another product.`);
      return false;
    }
    setSlugError("");
    return true;
  };

  const handleSlugChange = (val: string) => {
    const clean = val.toLowerCase().replace(/[^a-z0-9-_]/g, "-");
    setForm((prev) => ({ ...prev, slug: clean }));
    validateSlug(clean, initialData?._id);
  };

  const handleTitleChange = (newTitle: string) => {
    setForm((prev) => {
      const updates: Partial<ProductFormState> = { title: newTitle };
      if (!isEdit || !prev.slug || prev.slug === createSlug(prev.title)) {
        const autoSlug = createSlug(newTitle);
        updates.slug = autoSlug;
        validateSlug(autoSlug, undefined);
      }
      return { ...prev, ...updates };
    });
  };

  // ---
  // REVIEWS & PRICING PLANS HANDLERS
  // ---
  // Review Modal State
  // ---
  // SUBMISSION
  // ---
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Product title is required.");
      return;
    }

    const cleanSlug = form.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    if (!cleanSlug) {
      setSlugError("Please enter a valid page slug.");
      return;
    }

    if (!validateSlug(cleanSlug, initialData?._id)) {
      return;
    }

    if (form.category === "Custom" && (!form.customCategory || !form.customCategory.trim())) {
      toast.error("Please enter a custom category name before saving.");
      return;
    }

    setSaving(true);
    const toastId = toast.loading(isEdit ? "Updating product..." : "Creating product...");

    try {
      const payload = buildProductPayload(form, cleanSlug);

      const res = await fetch("/api/products", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isEdit && initialData?._id ? { _id: initialData._id, ...payload } : payload
        ),
      });

      const resJson = await res.json();
      toast.dismiss(toastId);

      if (!resJson.success) {
        if (resJson.message?.toLowerCase().includes("slug")) {
          setSlugError(resJson.message);
        }
        toast.error(resJson.message || "Failed to save product.");
        return;
      }

      toast.success(isEdit ? "Product updated successfully!" : "Product created successfully!");
      void queryClient.invalidateQueries({ queryKey: queryKeys.cms.products() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stats() });
      if (initialData?._id) void queryClient.invalidateQueries({ queryKey: queryKeys.cms.product(String(initialData._id)) });
      router.push("/dashboard/products");
      router.refresh();
    } catch (err: any) {
      toast.dismiss(toastId);
      toast.error(err.message || "Failed to save product.");
    } finally {
      setSaving(false);
    }
  };

  const hasVideo = Boolean(form.youtubeUrl || form.video);

  return (
    <div className="w-full space-y-6 pb-20">
      {/* ------------------------------------------------------------------------ TOP ACTION BAR ------------------------------------------------------------------------ */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-[#131417] p-4 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-xs">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/products"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-[4px] border border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-800 text-slate-700 dark:text-gray-200 hover:bg-slate-100 dark:hover:bg-gray-700 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Products
          </Link>
          <div className="h-5 w-px bg-slate-200 dark:bg-gray-800 hidden sm:block" />
          <div className="min-w-0">
            <h1
              className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 truncate max-w-[280px] sm:max-w-md lg:max-w-xl"
              title={isEdit ? `Edit Product: ${form.title || "Untitled"}` : "Add New SaaS / Finished Product"}
            >
              <Package className="w-5 h-5 text-[#0167D6] shrink-0" />
              <span className="truncate">{isEdit ? `Edit Product: ${form.title || "Untitled"}` : "Add New SaaS / Finished Product"}</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          <Link
            href="/dashboard/products"
            className="px-4 py-2 text-xs font-semibold rounded-[4px] border border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-800 transition"
          >
            Cancel
          </Link>

          {isEdit && form.slug && (
            <a
              href={getClientLink(`/products/${form.slug}`)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[4px] border border-blue-200 dark:border-blue-800 text-[#0167D6] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition"
            >
              <ExternalLink size={13} /> View Live Product
            </a>
          )}

          <button
            type="button"
            onClick={() => handleSubmit()}
            disabled={saving || Boolean(slugError) || (form.category === "Custom" && !form.customCategory?.trim())}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-white-always text-xs font-bold shadow-md shadow-blue-500/20 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            <span>{isEdit ? "Update Product" : "Publish Product"}</span>
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------------------ 2-COLUMN MASTER LAYOUT ------------------------------------------------------------------------ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Main Content (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Card 1: Product Overview & Meta */}
          <div className="bg-white dark:bg-[#131417] p-6 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-gray-800">
              <span className="w-6 h-6 rounded-[4px] bg-blue-50 text-[#0167D6] dark:bg-blue-900/30 flex items-center justify-center text-xs font-bold">
                1
              </span>
              Product Overview &amp; Meta
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                Product Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. PharmaCare Pro - Complete Pharmacy Management System &amp; POS"
                value={form.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Custom Page Slug (/products/slug) <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <div
                    className={`flex items-center flex-1 rounded-[4px] border overflow-hidden transition ${
                      slugError
                        ? "border-red-500 bg-red-50/10"
                        : "border-slate-300 dark:border-gray-700 bg-slate-50 dark:bg-[#18191D] focus-within:border-[#0167D6]"
                    }`}
                  >
                    <span className="px-2.5 py-2 bg-slate-100 dark:bg-gray-800 text-slate-500 dark:text-gray-400 text-xs font-mono border-r border-slate-300 dark:border-gray-700 shrink-0 select-none">
                      /products/
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="pharmacare-pro"
                      value={form.slug}
                      onChange={(e) => handleSlugChange(e.target.value)}
                      className="w-full px-2.5 py-2 bg-transparent text-xs text-slate-900 dark:text-white font-mono focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const auto = createSlug(form.title);
                      setForm((prev) => ({ ...prev, slug: auto }));
                      validateSlug(auto, initialData?._id);
                    }}
                    className="px-2.5 py-2 bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-gray-700 rounded-[4px] text-xs font-medium cursor-pointer shrink-0"
                  >
                    Auto
                  </button>
                </div>

                {slugError ? (
                  <div className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 font-medium mt-1">
                    <AlertCircle size={13} className="shrink-0" />
                    <span>{slugError}</span>
                  </div>
                ) : form.slug ? (
                  <p className="text-[11px] text-slate-600 dark:text-gray-400 flex items-center gap-1.5 mt-1">
                    <CheckCircle2 size={12} className="text-emerald-500 shrink-0" />
                    <span>
                      URL available: <strong className="text-emerald-600 dark:text-emerald-300 font-mono">/products/{form.slug}</strong>
                    </span>
                  </p>
                ) : null}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6] cursor-pointer"
                >
                  <option value="SaaS & ERP">SaaS &amp; ERP</option>
                  <option value="Healthcare & Pharmacy">Healthcare &amp; Pharmacy</option>
                  <option value="Restaurant & Food">Restaurant &amp; Food</option>
                  <option value="Retail & Supermarket">Retail &amp; Supermarket</option>
                  <option value="Education & School">Education &amp; School</option>
                  <option value="Accounting & Billing">Accounting &amp; Billing</option>
                  <option value="Custom">Custom</option>
                </select>
                {form.category === "Custom" && (
                  <div className="mt-2 space-y-1">
                    <input
                      type="text"
                      required
                      placeholder="Type custom category name..."
                      value={form.customCategory}
                      onChange={(e) => setForm((prev) => ({ ...prev, customCategory: e.target.value }))}
                      className={`w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border rounded-[4px] text-xs text-slate-900 dark:text-white focus:outline-none transition ${
                        !form.customCategory?.trim()
                          ? "border-red-500 focus:border-red-500"
                          : "border-slate-300 dark:border-gray-700 focus:border-[#0167D6]"
                      }`}
                    />
                    {!form.customCategory?.trim() && (
                      <p className="text-[11px] text-red-500 font-medium flex items-center gap-1">
                        <AlertCircle size={12} className="shrink-0" />
                        Custom category name is required
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                Tagline / Subheading
              </label>
              <input
                type="text"
                placeholder="e.g. Complete Cloud Pharmacy &amp; Medical Store POS, Batch Expiry Tracker &amp; Accounting ERP"
                value={form.tagline}
                onChange={(e) => setForm((prev) => ({ ...prev, tagline: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                Core Highlight Bullets (1 per line)
              </label>
              <Textarea
                rows={3}
                placeholder="Automated Batch &amp; Expiry Date Alert&#10;Generic Brand Recommendation System&#10;High-Speed Barcode POS Billing"
                value={form.featuresText}
                onChange={(e) => setForm((prev) => ({ ...prev, featuresText: e.target.value }))}
                className="w-full px-3.5 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6] font-mono leading-relaxed"
              />
            </div>
          </div>

          {/* Card 2: Detailed Description & Technical Specifications */}
          <div className="bg-white dark:bg-[#131417] p-6 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-gray-800">
              <span className="w-6 h-6 rounded-[4px] bg-blue-50 text-[#0167D6] dark:bg-blue-900/30 flex items-center justify-center text-xs font-bold">
                2
              </span>
              Detailed Description &amp; Technical Specs
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1.5">
                Complete Product Description *
              </label>
              <RichTextEditor
                value={form.description}
                onChange={(val) => setForm((prev) => ({ ...prev, description: val }))}
                placeholder="Write comprehensive product description, system architecture, benefits, and workflows..."
                minHeight="280px"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1.5">
                Technology Frameworks &amp; Tools
              </label>
              <TechnologyIconPicker
                selected={form.techStack || []}
                onChange={(newStack) => setForm((prev) => ({ ...prev, techStack: newStack }))}
              />
            </div>
          </div>

          <ProductPricingSection form={form} setForm={setForm} />
          <ProductReviewsSection form={form} setForm={setForm} />
        </div>
        <ProductSidebarSection form={form} setForm={setForm} isEdit={isEdit} />
      </div>
    </div>
  );
}
