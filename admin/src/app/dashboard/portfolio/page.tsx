"use client";

import React, { useEffect, useState, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import { confirmAction } from "@/lib/utils/confirm";
import { toast } from "@/lib/utils/toast";
import {
  Plus,
  Edit2,
  Trash2,
  Briefcase,
  Search,
  ExternalLink,
  ImageIcon,
  Video,
  Star,
  Play,
  Check,
  FileText,
  UploadCloud,
  CheckCircle2,
  Download,
  Loader2,
  ChevronLeft,
  ChevronRight,
  RefreshCw
} from "lucide-react";
import { PortfolioGridCard } from "./PortfolioGridCard";
import { cleanSnippet } from "@/lib/utils/richText";
import { Textarea } from "@/components/ui/textarea";

const ITEMS_PER_PAGE = 12;

export default function PortfolioThemesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Portfolio PDF Section State
  const [pdfForm, setPdfForm] = useState({
    heading: "okobiz Official Profile & Credentials 2024",
    subheading: "Corporate capabilities brochure, technology stack & verified client references • PDF (2.8 MB)",
    pdfUrl: "/assets/okobiz_profile-DvU1SuUS.pdf",
    badge: "",
  });
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [pdfSavedSuccess, setPdfSavedSuccess] = useState(false);
  const pdfInputRef = useRef<HTMLInputElement | null>(null);

  const themesQuery = useQuery({
    queryKey: queryKeys.cms.portfolio(),
    queryFn: () => apiJson<{ success: boolean; data: any[] }>("/api/themes"),
  });

  const pdfQuery = useQuery({
    queryKey: ["cms", "portfolio-pdf"],
    queryFn: () => apiJson<{ success: boolean; data: any }>("/api/portfolio-pdf"),
  });

  const themes = Array.isArray(themesQuery.data?.data) ? themesQuery.data.data : [];
  const loading = themesQuery.isLoading;
  const loadingPdf = pdfQuery.isLoading;

  useEffect(() => {
    const d = pdfQuery.data?.data;
    if (d) {
      setPdfForm({
        heading: d.heading || "okobiz Official Profile & Credentials 2024",
        subheading: d.subheading || "Corporate capabilities brochure, technology stack & verified client references • PDF (2.8 MB)",
        pdfUrl: d.pdfUrl || "/assets/okobiz_profile-DvU1SuUS.pdf",
        badge: d.badge || "",
      });
    }
  }, [pdfQuery.data]);

  const savePdfMutation = useMutation({
    mutationFn: (body: typeof pdfForm) =>
      apiJson("/api/portfolio-pdf", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      setPdfSavedSuccess(true);
      setTimeout(() => setPdfSavedSuccess(false), 5000);
      void queryClient.invalidateQueries({ queryKey: ["cms", "portfolio-pdf"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to save portfolio PDF settings.");
    },
  });
  const savingPdf = savePdfMutation.isPending;

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiJson(`/api/themes?id=${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.warning("Project deleted");
      void queryClient.invalidateQueries({ queryKey: queryKeys.cms.portfolio() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stats() });
    },
    onError: () => {
      toast.error("Failed to delete project");
    },
  });

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      alert("Please upload a valid PDF document (.pdf only).");
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      alert("PDF file size must be less than 20MB.");
      return;
    }

    setUploadingPdf(true);
    try {
      const previousPdfUrl = pdfForm.pdfUrl;
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();

      if (data.success && data.url) {
        if (previousPdfUrl && previousPdfUrl.includes("res.cloudinary.com")) {
          fetch(`/api/upload?url=${encodeURIComponent(previousPdfUrl)}`, { method: "DELETE" }).catch(() => {});
        }
        setPdfForm((prev) => ({ ...prev, pdfUrl: data.url }));
        alert("PDF uploaded successfully! Click 'Save & Publish Live' below to commit changes.");
      } else {
        alert(data.error || "Failed to upload PDF. Please try again.");
      }
    } catch (err) {
      console.error("PDF upload error:", err);
      alert("Failed to upload PDF to cloud.");
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSavePdf = (e: React.FormEvent) => {
    e.preventDefault();
    setPdfSavedSuccess(false);
    savePdfMutation.mutate(pdfForm);
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmAction({
      title: "Delete Project",
      description: "Are you sure you want to delete this project? Its images and videos will also be permanently deleted from cloud storage.",
      confirmLabel: "Delete Project",
      variant: "danger",
    });
    if (!ok) return;
    deleteMutation.mutate(id);
  };

  const filtered = themes.filter(
    (t) =>
      t.websiteTitle?.toLowerCase().includes(search.toLowerCase()) ||
      t.category?.toLowerCase().includes(search.toLowerCase()) ||
      t.clientName?.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginatedItems = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 300, behavior: "smooth" });
  };

  return (
    <div className="w-full space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
            <Briefcase className="text-[#3368B2]" size={24} />
            Portfolio Projects &amp; Case Studies
          </h1>
          <p className="text-slate-500 dark:text-gray-400 text-xs mt-1">
            Manage completed projects, client showcase works, video showcases, and credentials PDF
          </p>
        </div>
        <Link
          href="/dashboard/portfolio/create"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#3368B2] hover:bg-blue-600 text-white text-xs font-bold shadow-lg shadow-blue-900/30 transition cursor-pointer"
        >
          <Plus size={16} /> Add New Project
        </Link>
      </div>

      {/* Portfolio PDF Download Section Management */}
      <div className="bg-white dark:bg-[#131417] border border-slate-200 dark:border-gray-800 rounded-[4px] p-6 shadow-xs relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-200 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[4px] bg-blue-50 dark:bg-[#3368B2]/20 border border-blue-200 dark:border-[#3368B2]/40 flex items-center justify-center text-[#0167D6] dark:text-[#3368B2]">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Portfolio PDF Section
              </h2>
              <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                Edit the heading, subheading, and company credentials PDF file shown at the top of the client portfolio page.
              </p>
            </div>
          </div>

          {pdfSavedSuccess && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-[4px] bg-emerald-50 dark:bg-green-500/20 border border-emerald-200 dark:border-green-500/40 text-emerald-700 dark:text-green-400 text-xs font-semibold animate-pulse">
              <CheckCircle2 size={14} />
              <span>Saved and published live!</span>
            </div>
          )}
        </div>

        <form onSubmit={handleSavePdf} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1.5">
                Section Heading
              </label>
              <input
                type="text"
                value={pdfForm.heading}
                onChange={(e) => setPdfForm({ ...pdfForm, heading: e.target.value })}
                placeholder="e.g. okobiz Official Profile & Credentials 2024"
                className="w-full bg-white dark:bg-[#181A1E] border border-slate-300 dark:border-gray-800 rounded-[4px] px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#3368B2]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1.5">
                Badge Tag Text
              </label>
              <input
                type="text"
                value={pdfForm.badge}
                onChange={(e) => setPdfForm({ ...pdfForm, badge: e.target.value })}
                placeholder="e.g. VERIFIED"
                className="w-full bg-white dark:bg-[#181A1E] border border-slate-300 dark:border-gray-800 rounded-[4px] px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#3368B2]"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1.5">
                Subheading Description
              </label>
              <Textarea
                value={pdfForm.subheading}
                onChange={(e) => setPdfForm({ ...pdfForm, subheading: e.target.value })}
                rows={2}
                placeholder="Brief document description (e.g. Corporate capabilities brochure...)"
                className="w-full bg-white dark:bg-[#181A1E] border border-slate-300 dark:border-gray-800 rounded-[4px] px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#3368B2]"
                required
              />
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-[#181A1E] border border-slate-200 dark:border-gray-800/80 rounded-[4px] p-4 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="w-10 h-10 rounded-[4px] bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500 shrink-0">
                <FileText size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="truncate max-w-[280px] sm:max-w-md">{pdfForm.pdfUrl || "No file uploaded"}</span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-gray-400 mt-0.5">
                  PDF format • Max file size 20MB • Cloud Storage
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
              <input
                ref={pdfInputRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={handlePdfUpload}
              />

              <button
                type="button"
                onClick={() => pdfInputRef.current?.click()}
                disabled={uploadingPdf}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] bg-white dark:bg-[#1F2228] border border-slate-300 dark:border-gray-700 hover:border-slate-400 dark:hover:border-gray-500 text-xs font-semibold text-slate-700 dark:text-gray-200 hover:text-slate-900 dark:hover:text-white transition disabled:opacity-50 cursor-pointer"
              >
                {uploadingPdf ? <Loader2 size={13} className="animate-spin" /> : <UploadCloud size={13} />}
                <span>{uploadingPdf ? "Uploading..." : "Replace PDF File"}</span>
              </button>

              {pdfForm.pdfUrl && (
                <a
                  href={pdfForm.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-gray-700 hover:bg-slate-200 dark:hover:bg-white/10 text-xs font-semibold text-slate-700 dark:text-gray-300 hover:text-slate-900 dark:hover:text-white transition"
                >
                  <Download size={13} />
                  <span>Download / Preview</span>
                </a>
              )}

              <button
                type="submit"
                disabled={savingPdf || uploadingPdf}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[4px] bg-[#3368B2] hover:bg-blue-600 text-white text-xs font-bold transition disabled:opacity-50 cursor-pointer shadow-md shadow-blue-900/20"
              >
                {savingPdf ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                <span>{savingPdf ? "Saving..." : "Save & Publish Live"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white dark:bg-[#131417] border border-slate-200 dark:border-gray-800 rounded-[4px] p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500" />
          <input
            type="text"
            placeholder="Search projects, client, or category..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-slate-50 dark:bg-[#181A1E] border border-slate-300 dark:border-gray-800 rounded-[4px] pl-9 pr-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#3368B2]"
          />
        </div>
        <div className="text-xs text-slate-500 dark:text-gray-400 font-medium">
          Total Projects: <span className="text-slate-900 dark:text-white font-bold">{filtered.length}</span>
        </div>
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div className="text-center py-20 text-gray-500 text-xs">
          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#3368B2]" />
          Loading portfolio projects...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-[#131417] border border-gray-800 rounded-[4px] p-12 text-center text-gray-400 text-sm">
          <Briefcase className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="font-semibold text-white">No projects found</p>
          <p className="text-xs text-gray-500 mt-1 mb-5">Click below to add your first portfolio showcase</p>
          <Link
            href="/dashboard/portfolio/create"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[4px] bg-[#3368B2] text-white text-xs font-bold"
          >
            <Plus size={14} /> Add Project
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
            {paginatedItems.map((item) => (
              <PortfolioGridCard
                key={item._id}
                item={item}
                cleanSnippet={cleanSnippet}
                handleDelete={handleDelete}
              />
            ))}
          </div>

          {/* 12 items pagination bar */}
          {filtered.length > 0 && (
            <div className="pt-6 border-t border-slate-200 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-xs text-slate-500 dark:text-gray-400">
                Showing <span className="text-slate-900 dark:text-white font-semibold">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to{" "}
                <span className="text-slate-900 dark:text-white font-semibold">{Math.min(filtered.length, currentPage * ITEMS_PER_PAGE)}</span> of{" "}
                <span className="text-slate-900 dark:text-white font-semibold">{filtered.length}</span> projects
              </p>

              {totalPages > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[4px] text-xs font-semibold bg-white dark:bg-[#131417] border border-slate-200 dark:border-gray-800 text-slate-700 dark:text-gray-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  >
                    <ChevronLeft size={13} />
                    <span>Prev</span>
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => handlePageChange(p)}
                      className={`w-7 h-7 rounded-[4px] text-xs font-bold transition ${
                        currentPage === p
                          ? "bg-[#0167D6] text-white border border-[#0167D6]"
                          : "bg-white dark:bg-[#131417] border border-slate-200 dark:border-gray-800 text-slate-700 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-gray-700"
                      }`}
                    >
                      {p}
                    </button>
                  ))}

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[4px] text-xs font-semibold bg-white dark:bg-[#131417] border border-slate-200 dark:border-gray-800 text-slate-700 dark:text-gray-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  >
                    <span>Next</span>
                    <ChevronRight size={13} />
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
