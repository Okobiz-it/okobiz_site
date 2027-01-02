"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import {
  Search,
  ExternalLink,
  Play,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Layers,
  ArrowUpDown,
  Check,
  ImageIcon,
  ShieldCheck,
  Cpu,
  Monitor,
  Phone
} from "lucide-react";
import { ProductItem } from "@/data/mockData";
import { getProducts, ServiceClientItem } from "@/lib/api";
import { isYouTubeUrl, getYouTubeThumbnailUrl } from "@/lib/youtube";
import SectionLoader from "@/components/feedback/SectionLoader";
import DataLoadError from "@/components/feedback/DataLoadError";
import HireUsModal from "@/components/modals/HireUsModal";

interface BusinessSoftwareViewProps {
  service: ServiceClientItem;
}

export default function BusinessSoftwareView({ service }: BusinessSoftwareViewProps) {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("Recommended");

  // Hire Us Modal state
  const [hireModalOpen, setHireModalOpen] = useState(false);
  const [targetSoftware, setTargetSoftware] = useState("");

  const fetchLiveProducts = async () => {
    try {
      setLoading(true);
      setError(false);
      const data = await getProducts();
      if (Array.isArray(data)) {
        setProducts(data);
      } else {
        setError(true);
      }
    } catch (e) {
      console.warn("Failed to fetch live products:", e);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveProducts();
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (p.status === "draft") return false;
        const matchSearch =
          p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (p.tagline && p.tagline.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (p.category && p.category.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchCategory =
          selectedCategory === "All" || p.category === selectedCategory;
        return matchSearch && matchCategory;
      })
      .sort((a, b) => {
        const getLowestPrice = (prod: ProductItem) => {
          if (!prod.pricingPlans || prod.pricingPlans.length === 0) return 0;
          return Math.min(...prod.pricingPlans.map((pl) => pl.price));
        };

        switch (sortBy) {
          case "PriceLow":
            return getLowestPrice(a) - getLowestPrice(b);
          case "PriceHigh":
            return getLowestPrice(b) - getLowestPrice(a);
          case "Popular":
            return (b.popularBadge ? 1 : 0) - (a.popularBadge ? 1 : 0);
          default:
            return (a.order || 0) - (b.order || 0);
        }
      });
  }, [products, searchTerm, selectedCategory, sortBy]);

  const handleOpenHire = (prodTitle?: string) => {
    setTargetSoftware(prodTitle || "Business Software Solution");
    setHireModalOpen(true);
  };

  return (
    <div className="space-y-12 pb-16">
      {/* ── INTRO HERO HIGHLIGHT ── */}
      <section className="bg-slate-50 dark:bg-[#121316] border border-slate-200 dark:border-gray-800 rounded-lg p-6 sm:p-8 lg:p-10 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-3xl space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900/50 text-purple-600 dark:text-purple-300 text-xs font-bold uppercase tracking-wider">
            <Layers size={14} /> Turnkey Business Software Catalog
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
            Ready-to-Deploy ERP, POS &amp; Cloud Management Suites
          </h2>

          <p className="text-sm sm:text-base text-slate-600 dark:text-gray-300 leading-relaxed">
            Eliminate costly development delays with our production-tested business software solutions. Each system includes multi-branch inventory, automated billing, role permissions, and instant live interactive demos.
          </p>

          <div className="pt-2 flex flex-wrap gap-4 items-center">
            <button
              type="button"
              onClick={() => handleOpenHire("Custom Business Software Architecture")}
              className="px-6 py-3 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-500/20 transition cursor-pointer"
            >
              Request Custom Enterprise Software
            </button>
            <a
              href="tel:+8801973590937"
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-gray-300 hover:text-[#0167D6] transition"
            >
              <Phone size={14} className="text-[#0167D6]" /> Talk to a Software Architect
            </a>
          </div>
        </div>
      </section>

      {/* ── SEARCH & FILTER CONTROLS ── */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles size={18} className="text-[#0167D6]" />
              Available Software Systems ({filteredProducts.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-gray-400">
              Select any system to test the live demo, review feature plans, or inquire for immediate installation.
            </p>
          </div>

          {/* Search bar */}
          <div className="flex items-center gap-3">
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                placeholder="Search ERP, POS, retail..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#15171D] border border-slate-200 dark:border-gray-800 rounded-[4px] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
              />
              <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            </div>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 bg-white dark:bg-[#15171D] border border-slate-200 dark:border-gray-800 rounded-[4px] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6] shrink-0"
            >
              <option value="Recommended">Recommended</option>
              <option value="Popular">Most Popular</option>
              <option value="PriceLow">Price: Low to High</option>
              <option value="PriceHigh">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-[4px] text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#0167D6] text-white shadow-xs font-bold"
                  : "bg-white dark:bg-[#15171D] text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-gray-800"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* ── PRODUCTS GRID ── */}
      {loading ? (
        <SectionLoader size="lg" />
      ) : error ? (
        <DataLoadError
          title="Software Catalog Couldn't Load"
          message="Failed to retrieve live software systems. Please try again."
          onRetry={fetchLiveProducts}
        />
      ) : filteredProducts.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-[#131417] border border-slate-200 dark:border-gray-800 rounded-lg">
          <Layers size={36} className="mx-auto text-slate-400 mb-3" />
          <h4 className="text-base font-bold text-slate-800 dark:text-white">No software systems match your filter</h4>
          <p className="text-xs text-slate-500 mt-1">Try resetting the search keywords or category selection.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((prod) => {
            const hasVideo = Boolean(prod.video && prod.video.trim());
            const isYt = isYouTubeUrl(prod.video);
            const ytThumb = isYt ? getYouTubeThumbnailUrl(prod.video) : null;
            const isVideoFirst = prod.mediaType === "video" && hasVideo;
            const displayImage = isVideoFirst
              ? (prod.videoThumbnail || ytThumb || prod.thumbnail || (prod.images && prod.images[0]) || "/assets/website-app-DOXr3sR7.webp")
              : (prod.thumbnail || (prod.images && prod.images[0]) || ytThumb || "/assets/website-app-DOXr3sR7.webp");

            const lowestPrice = prod.pricingPlans && prod.pricingPlans.length > 0
              ? Math.min(...prod.pricingPlans.map((p) => p.price))
              : null;

            return (
              <div
                key={prod._id}
                className="bg-white dark:bg-[#16171B] border border-slate-200 dark:border-gray-800/80 rounded-lg overflow-hidden flex flex-col justify-between group hover:border-[#0167D6] hover:shadow-xl transition-all duration-300"
              >
                {/* Media Container */}
                <div className="relative aspect-video w-full bg-slate-100 dark:bg-black overflow-hidden">
                  <img
                    src={displayImage}
                    alt={prod.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none" />

                  {/* Badges */}
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
                    {prod.popularBadge && (
                      <span className="px-2 py-0.5 rounded-[4px] bg-amber-500 text-white text-[10px] font-bold shadow-sm">
                        POPULAR
                      </span>
                    )}
                    {hasVideo && (
                      <span className="px-2 py-0.5 rounded-[4px] bg-rose-600 text-white text-[10px] font-bold flex items-center gap-1 shadow-sm">
                        <Play size={10} className="fill-white" /> VIDEO
                      </span>
                    )}
                  </div>

                  {prod.category && (
                    <div className="absolute bottom-2.5 left-2.5">
                      <span className="px-2 py-0.5 rounded bg-black/70 backdrop-blur-xs text-white text-[10.5px] font-semibold border border-white/20">
                        {prod.category}
                      </span>
                    </div>
                  )}

                  {lowestPrice !== null && (
                    <div className="absolute bottom-2.5 right-2.5">
                      <span className="px-2.5 py-0.5 rounded bg-[#0167D6] text-white text-xs font-extrabold shadow-sm font-mono">
                        From ৳ {lowestPrice.toLocaleString("en-IN")}
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <h4 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-[#0167D6] transition line-clamp-1">
                      {prod.title}
                    </h4>
                    {prod.tagline && (
                      <p className="text-xs font-medium text-[#0167D6] dark:text-[#3368B2] line-clamp-1">
                        {prod.tagline}
                      </p>
                    )}
                    <p className="text-xs text-slate-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                      {prod.description}
                    </p>
                  </div>

                  {/* Features Peek */}
                  {Array.isArray(prod.features) && prod.features.length > 0 && (
                    <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-gray-800/80">
                      {prod.features.slice(0, 2).map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-gray-300">
                          <Check size={12} className="text-emerald-500 shrink-0" />
                          <span className="truncate">{feat}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Actions Footer */}
                <div className="p-3.5 bg-slate-50/80 dark:bg-[#121316] border-t border-slate-200 dark:border-gray-800 flex items-center justify-between gap-2">
                  {prod.liveUrl ? (
                    <a
                      href={prod.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[4px] bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-800 dark:text-white text-xs font-semibold transition"
                    >
                      <ExternalLink size={12} />
                      <span>Live Demo</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenHire(prod.title)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[4px] bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-800 dark:text-white text-xs font-semibold transition cursor-pointer"
                    >
                      <span>Inquire Demo</span>
                    </button>
                  )}

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/products/${prod.slug || prod._id}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold transition shadow-xs"
                    >
                      <span>Details</span>
                      <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Hire Us Inquiry Modal */}
      <HireUsModal
        isOpen={hireModalOpen}
        onClose={() => setHireModalOpen(false)}
        serviceTitle="Business Software"
        amenityTitle={targetSoftware}
      />
    </div>
  );
}
