"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ShieldCheck,
  Search,
  Eye,
  KeyRound,
  MessageCircle,
  Check,
  X,
  Trash2,
  RefreshCw,
  Calendar,
  AlertCircle,
  PlayCircle,
  CreditCard,
  Receipt,
  Building2,
  User,
  Phone,
  Mail,
  MapPin,
  Copy,
  ExternalLink,
  FileText,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { toast } from "@/lib/toast";
import { CrmPagination, paginateList } from "@/components/crm/crm-ui";

type TabKey = "demo" | "paid" | "manual" | "all";
type DatePreset = "ALL" | "TODAY" | "YESTERDAY" | "THIS_MONTH" | "THIS_YEAR" | "CUSTOM";

interface BusinessRecord {
  id: number | string;
  name?: string;
  owner_name?: string;
  email?: string;
  contact_number?: string;
  phone?: string;
  address?: string;
  city?: string;
  business_type?: string;
  status?: string;
  rejection_reason?: string | null;
  initial_password?: string | null;
  nid_number?: string | null;
  nid_front?: string | null;
  nid_back?: string | null;
  trade_license_number?: string | null;
  trade_license_doc?: string | null;
  plan_id?: number;
  billing_cycle?: string;
  payment_method?: string | null;
  payment_sender_number?: string | null;
  payment_trx_id?: string | null;
  payment_screenshot?: string | null;
  payment_amount?: string | number | null;
  is_demo?: boolean;
  demo_approved_at?: string | null;
  demo_expires_at?: string | null;
  plan?: {
    id?: number;
    name?: string;
    price_monthly?: string;
    price_annual?: string;
    trial_days?: number;
    max_branches?: number;
    max_staff?: number;
  } | null;
  created_at?: string;
  updated_at?: string;
  approved_at?: string | null;
}

function formatDateYMD(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function getDateRange(preset: DatePreset): { start?: string; end?: string } {
  const now = new Date();
  if (preset === "TODAY") {
    const s = formatDateYMD(now);
    return { start: s, end: s };
  }
  if (preset === "YESTERDAY") {
    const y = new Date(now.getTime() - 86400000);
    const s = formatDateYMD(y);
    return { start: s, end: s };
  }
  if (preset === "THIS_MONTH") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return { start: formatDateYMD(start), end: formatDateYMD(now) };
  }
  if (preset === "THIS_YEAR") {
    const start = new Date(now.getFullYear(), 0, 1);
    return { start: formatDateYMD(start), end: formatDateYMD(now) };
  }
  return {};
}

function generateRandomPassword(length = 10): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$";
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

function normalizeWhatsAppPhone(raw?: string | null): string {
  const digits = String(raw || "").replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("01") && digits.length === 11) return `88${digits}`;
  return digits;
}

function isPdfUrl(url?: string | null): boolean {
  if (!url) return false;
  return url.toLowerCase().split("?")[0].endsWith(".pdf");
}

function hasKycOrPaymentDocs(biz: BusinessRecord): boolean {
  return Boolean(
    biz.nid_front ||
      biz.nid_back ||
      biz.trade_license_doc ||
      biz.payment_screenshot ||
      biz.payment_trx_id ||
      biz.payment_sender_number
  );
}

export default function BizPosVerificationsPage() {
  const [businesses, setBusinesses] = useState<BusinessRecord[]>([]);
  const [allForCounts, setAllForCounts] = useState<BusinessRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<TabKey>("demo");
  const [statusFilter, setStatusFilter] = useState<string>("PENDING");
  const [search, setSearch] = useState("");
  const [datePreset, setDatePreset] = useState<DatePreset>("ALL");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Modals
  const [inspectTarget, setInspectTarget] = useState<BusinessRecord | null>(null);
  const [showEmbeddedPdf, setShowEmbeddedPdf] = useState(false);
  const [passwordTarget, setPasswordTarget] = useState<BusinessRecord | null>(null);
  const [customPassword, setCustomPassword] = useState("");
  const [rejectTarget, setRejectTarget] = useState<BusinessRecord | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [submittingAction, setSubmittingAction] = useState(false);

  const loadTabCounts = useCallback(async () => {
    try {
      const res = await fetch("/api/bizpos/verifications?status=ALL");
      const json = await res.json();
      if (res.ok && json.success && Array.isArray(json.data)) {
        setAllForCounts(json.data);
      }
    } catch {
      // ignore count refresh error
    }
  }, []);

  const loadVerifications = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const params = new URLSearchParams();
      params.set("status", activeTab === "all" ? "ALL" : statusFilter);
      if (activeTab === "demo") {
        params.set("demo_filter", "DEMO_ONLY");
      } else if (activeTab === "paid" || activeTab === "manual") {
        params.set("demo_filter", "REGULAR_ONLY");
      }
      if (search.trim()) params.set("search", search.trim());

      if (datePreset === "CUSTOM") {
        if (customStart) params.set("start_date", customStart);
        if (customEnd) params.set("end_date", customEnd);
      } else if (datePreset !== "ALL") {
        const range = getDateRange(datePreset);
        if (range.start) params.set("start_date", range.start);
        if (range.end) params.set("end_date", range.end);
      }

      const res = await fetch(`/api/bizpos/verifications?${params.toString()}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        setApiError(json.message || "Failed to load verifications from BizPos backend");
        setBusinesses([]);
      } else {
        const list = Array.isArray(json.data) ? json.data : [];
        setBusinesses(list);
      }
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Network error contacting BizPos proxy");
    } finally {
      setLoading(false);
    }
  }, [activeTab, statusFilter, search, datePreset, customStart, customEnd]);

  useEffect(() => {
    loadVerifications();
  }, [loadVerifications]);

  useEffect(() => {
    loadTabCounts();
  }, [loadTabCounts]);

  const tabCounts = useMemo(() => {
    const pendingDemo = allForCounts.filter(
      (b) => b.is_demo && String(b.status).toUpperCase() === "PENDING"
    ).length;
    const pendingPaid = allForCounts.filter(
      (b) => !b.is_demo && String(b.status).toUpperCase() === "PENDING"
    ).length;
    const manualCount = allForCounts.filter(
      (b) =>
        !b.is_demo &&
        (b.payment_method === "MANUAL_BKASH" ||
          Boolean(b.payment_screenshot || b.payment_trx_id || b.payment_sender_number))
    ).length;
    return {
      demo: pendingDemo,
      paid: pendingPaid,
      manual: manualCount,
      all: allForCounts.length,
    };
  }, [allForCounts]);

  const tabFiltered = useMemo(() => {
    if (activeTab === "manual") {
      return businesses.filter((b) =>
        Boolean(
          b.payment_method === "MANUAL_BKASH" ||
            b.payment_screenshot ||
            b.payment_trx_id ||
            b.payment_sender_number
        )
      );
    }
    return businesses;
  }, [businesses, activeTab]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, statusFilter, search, datePreset]);

  const pagination = useMemo(() => paginateList(tabFiltered, currentPage, 20), [tabFiltered, currentPage]);

  const handleTabClick = (tab: TabKey) => {
    setActiveTab(tab);
    if (tab === "manual" || tab === "all") {
      setStatusFilter("ALL");
    } else {
      setStatusFilter("PENDING");
    }
  };

  const handleApprove = async (biz: BusinessRecord) => {
    if (!window.confirm(`Approve "${biz.name || biz.id}" and activate subscription?`)) return;
    setSubmittingAction(true);
    try {
      const res = await fetch("/api/bizpos/verifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId: biz.id,
          action: "APPROVE",
          trialDays: biz.plan?.trial_days || 14,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success(`Approved ${biz.name || "business"} & sent activation email`);
        loadVerifications();
        loadTabCounts();
      } else {
        toast.error(json.message || "Failed to approve business");
      }
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setSubmittingAction(true);
    try {
      const res = await fetch("/api/bizpos/verifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId: rejectTarget.id,
          action: "REJECT",
          rejectionReason: rejectionReason.trim() || "Verification requirements not met",
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success(`Rejected ${rejectTarget.name || "business"}`);
        setRejectTarget(null);
        setRejectionReason("");
        loadVerifications();
        loadTabCounts();
      } else {
        toast.error(json.message || "Failed to reject business");
      }
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleSetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordTarget || !customPassword.trim()) {
      toast.error("Please enter or generate a password");
      return;
    }
    setSubmittingAction(true);
    try {
      const res = await fetch("/api/bizpos/verifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId: passwordTarget.id,
          action: "SET_PASSWORD",
          password: customPassword.trim(),
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success(`Password updated for ${passwordTarget.name || "business"}`);
        setPasswordTarget(null);
        setCustomPassword("");
        loadVerifications();
      } else {
        toast.error(json.message || "Failed to set password");
      }
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleDelete = async (biz: BusinessRecord) => {
    if (
      !window.confirm(
        `Permanently delete "${biz.name || biz.id}" and all related data? This cannot be undone.`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/bizpos/verifications?id=${encodeURIComponent(String(biz.id))}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast.success("Business registration deleted permanently");
      loadVerifications();
      loadTabCounts();
    } else {
      toast.error(json.message || "Failed to delete business");
    }
  };

  const getStatusBadge = (status?: string) => {
    const s = String(status || "PENDING").toUpperCase();
    if (s === "APPROVED" || s === "ACTIVE") {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }
    if (s === "REJECTED" || s === "SUSPENDED") {
      return "bg-red-50 text-red-700 border-red-200";
    }
    return "bg-amber-50 text-amber-700 border-amber-200";
  };

  const copyText = (val: string, label: string) => {
    navigator.clipboard.writeText(val);
    toast.success(`${label} copied`);
  };

  return (
    <div className="space-y-5 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 shadow-2xs">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0167D6] border border-blue-200 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              Pending Approvals &amp; KYC
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Review business credentials, KYC documents, and plan upgrade payment submissions.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            loadVerifications();
            loadTabCounts();
          }}
          className="h-9 text-xs cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
        </Button>
      </div>

      {apiError && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">BizPos Backend Connection Notice</div>
            <div className="mt-0.5">{apiError}</div>
          </div>
        </div>
      )}

      {/* Top Tabs with live counts */}
      <div className="flex items-center gap-5 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        <button
          type="button"
          onClick={() => handleTabClick("demo")}
          className={`pb-2.5 px-1 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap border-b-2 transition cursor-pointer ${
            activeTab === "demo"
              ? "border-[#0167D6] text-[#0167D6]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <PlayCircle className="w-3.5 h-3.5" /> Free Demo Requests
          <span className="ml-1 px-1.5 py-0.2 rounded-full bg-blue-100 text-[#0167D6] text-[10px] font-bold">
            {tabCounts.demo}
          </span>
        </button>
        <button
          type="button"
          onClick={() => handleTabClick("paid")}
          className={`pb-2.5 px-1 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap border-b-2 transition cursor-pointer ${
            activeTab === "paid"
              ? "border-[#0167D6] text-[#0167D6]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" /> Paid Plan Subscriptions
          <span className="ml-1 px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
            {tabCounts.paid}
          </span>
        </button>
        <button
          type="button"
          onClick={() => handleTabClick("manual")}
          className={`pb-2.5 px-1 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap border-b-2 transition cursor-pointer ${
            activeTab === "manual"
              ? "border-[#0167D6] text-[#0167D6]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <Receipt className="w-3.5 h-3.5" /> Manual Payment Verifications
          <span className="ml-1 px-1.5 py-0.2 rounded-full bg-pink-100 text-pink-700 text-[10px] font-bold">
            {tabCounts.manual}
          </span>
        </button>
        <button
          type="button"
          onClick={() => handleTabClick("all")}
          className={`pb-2.5 px-1 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap border-b-2 transition cursor-pointer ${
            activeTab === "all"
              ? "border-[#0167D6] text-[#0167D6]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <Building2 className="w-3.5 h-3.5" /> All Registrations
          <span className="ml-1 px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
            {tabCounts.all}
          </span>
        </button>
      </div>

      {/* Search + Date Filters */}
      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs p-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <div className="relative flex-1 min-w-[240px] max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by business name, owner, NID, or email..."
                className="pl-9 h-9 text-xs bg-white dark:bg-slate-950"
              />
            </div>
            {activeTab !== "all" && (
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 text-xs font-medium"
              >
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
                <option value="SUSPENDED">Suspended</option>
                <option value="ALL">All Statuses</option>
              </select>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-slate-400 font-semibold flex items-center gap-1 mr-1">
              <Calendar className="w-3.5 h-3.5" /> DATE:
            </span>
            {(
              [
                { key: "ALL", label: "All Time" },
                { key: "TODAY", label: "Today" },
                { key: "YESTERDAY", label: "Yesterday" },
                { key: "THIS_MONTH", label: "This Month" },
                { key: "THIS_YEAR", label: "This Year" },
                { key: "CUSTOM", label: "Custom" },
              ] as { key: DatePreset; label: string }[]
            ).map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => setDatePreset(d.key)}
                className={`px-2.5 py-1.5 rounded-md font-semibold transition cursor-pointer ${
                  datePreset === d.key
                    ? "bg-[#0167D6] !text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                }`}
              >
                {d.label}
              </button>
            ))}
            {datePreset === "CUSTOM" && (
              <div className="flex items-center gap-1.5 ml-1">
                <Input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="h-7 text-[11px] w-32"
                />
                <span className="text-slate-400">–</span>
                <Input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="h-7 text-[11px] w-32"
                />
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Main Table */}
      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50/90 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4">Business</th>
                <th className="py-3 px-3">Owner Contact</th>
                <th className="py-3 px-3">Documents</th>
                <th className="py-3 px-3">Password</th>
                <th className="py-3 px-3">Quick WhatsApp</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Loading registrations...
                  </td>
                </tr>
              ) : pagination.pageItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    No business registrations match the current filters.
                  </td>
                </tr>
              ) : (
                pagination.pageItems.map((biz) => {
                  const phoneNumber = biz.contact_number || biz.phone || "";
                  const waPhone = normalizeWhatsAppPhone(phoneNumber);
                  const planLabel = biz.is_demo
                    ? `${biz.plan?.trial_days || 3} DAYS DEMO`
                    : `${biz.plan?.name || "Standard"} · ${biz.billing_cycle || "MONTHLY"}`;
                  const docsPresent = hasKycOrPaymentDocs(biz);
                  const statusUpper = String(biz.status || "PENDING").toUpperCase();

                  return (
                    <tr
                      key={String(biz.id)}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition"
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {biz.name || `Business #${biz.id}`}
                        </div>
                        {(biz.address || biz.city) && (
                          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <span>{[biz.address, biz.city].filter(Boolean).join(", ")}</span>
                          </div>
                        )}
                        <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                          <Badge className="bg-[#0167D6] !text-white border-0 text-[10px] font-bold">
                            {planLabel}
                          </Badge>
                          {Number(biz.payment_amount || 0) > 0 && (
                            <Badge className="bg-pink-50 text-pink-700 border-pink-200 text-[10px] font-bold">
                              ৳{Number(biz.payment_amount).toLocaleString("en-IN")}
                            </Badge>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 space-y-0.5">
                        <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                          <User className="w-3 h-3 text-slate-400" />
                          {biz.owner_name || "—"}
                        </div>
                        {phoneNumber && (
                          <div className="text-[11px] text-[#0167D6] flex items-center gap-1 font-mono">
                            <Phone className="w-3 h-3" /> {phoneNumber}
                          </div>
                        )}
                        {biz.email && (
                          <div className="text-[11px] text-slate-500 flex items-center gap-1">
                            <Mail className="w-3 h-3 text-slate-400" /> {biz.email}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-3 space-y-1">
                        <div className="text-[11px]">
                          <span className="text-slate-400 font-semibold">NID: </span>
                          <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                            {biz.nid_number || (biz.nid_front ? "Uploaded" : "—")}
                          </span>
                        </div>
                        <div className="text-[11px]">
                          <span className="text-slate-400 font-semibold">TRADE LIC: </span>
                          <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                            {biz.trade_license_number || (biz.trade_license_doc ? "Uploaded" : "—")}
                          </span>
                        </div>
                        {docsPresent ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setShowEmbeddedPdf(false);
                              setInspectTarget(biz);
                            }}
                            className="h-6 px-2 text-[10px] border-emerald-200 text-emerald-700 hover:bg-emerald-50 cursor-pointer mt-1"
                          >
                            <Eye className="w-3 h-3 mr-1" /> Inspect Docs
                          </Button>
                        ) : (
                          <span className="inline-block text-[10px] text-slate-400 italic mt-0.5">
                            No KYC Docs
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 space-y-1">
                        {biz.initial_password && (
                          <div className="font-mono text-[10px] text-slate-500">
                            Pass: <strong className="text-slate-700 dark:text-slate-300">{biz.initial_password}</strong>
                          </div>
                        )}
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setPasswordTarget(biz);
                            setCustomPassword(biz.initial_password || generateRandomPassword());
                          }}
                          className="h-7 px-2.5 text-[11px] border-amber-300 text-amber-800 bg-amber-50/60 hover:bg-amber-100 cursor-pointer"
                        >
                          <KeyRound className="w-3 h-3 mr-1" />{" "}
                          {biz.initial_password ? "Reset Password" : "Generate Password"}
                        </Button>
                      </td>

                      <td className="py-3.5 px-3">
                        {waPhone ? (
                          <a
                            href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                              `Hello ${biz.owner_name || biz.name || ""}, regarding your BizPOS registration...`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 !text-white text-[11px] font-semibold transition"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                          </a>
                        ) : (
                          <span className="text-slate-400 text-[11px]">No phone</span>
                        )}
                      </td>

                      <td className="py-3.5 px-3">
                        <Badge className={`text-[10px] font-bold uppercase ${getStatusBadge(biz.status)}`}>
                          {statusUpper === "PENDING" ? "PENDING REVIEW" : statusUpper}
                        </Badge>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {statusUpper !== "APPROVED" && (
                            <Button
                              type="button"
                              size="sm"
                              disabled={submittingAction}
                              onClick={() => handleApprove(biz)}
                              className="h-7 px-2.5 text-[11px] bg-emerald-600 hover:bg-emerald-700 !text-white cursor-pointer"
                            >
                              <Check className="w-3 h-3 mr-1" /> Approve
                            </Button>
                          )}
                          {statusUpper !== "REJECTED" && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={submittingAction}
                              onClick={() => {
                                setRejectTarget(biz);
                                setRejectionReason("");
                              }}
                              className="h-7 px-2.5 text-[11px] border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                            >
                              <X className="w-3 h-3 mr-1" /> Reject
                            </Button>
                          )}
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={submittingAction}
                            onClick={() => handleDelete(biz)}
                            className="h-7 px-2.5 text-[11px] border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3 mr-1" /> Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <CrmPagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          startIndex={pagination.startIndex}
          endIndex={pagination.endIndex}
          itemLabel="applications"
          onPageChange={setCurrentPage}
        />
      </Card>

      {/* Rich Inspect Docs Modal */}
      {inspectTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Inspect Documents &amp; Payment · {inspectTarget.name}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Owner: {inspectTarget.owner_name || "—"} · {inspectTarget.contact_number || "—"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectTarget(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs overflow-y-auto flex-1 min-h-0">
              {/* bKash / Payment Verification Card — only show bKash details when payment_method is MANUAL_BKASH or bKash slip/trx exists */}
              {(inspectTarget.payment_method === "MANUAL_BKASH" ||
                inspectTarget.payment_screenshot ||
                (inspectTarget.payment_trx_id && !inspectTarget.is_demo) ||
                inspectTarget.payment_sender_number) && (
                <div className="rounded-xl border border-pink-200 bg-pink-50/30 dark:bg-pink-950/10 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-md bg-pink-600 text-white font-bold flex items-center justify-center text-[11px]">
                        ৳
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white text-sm">
                        bKash Payment Verification
                      </span>
                      {inspectTarget.payment_method && (
                        <Badge className="bg-pink-100 text-pink-700 border-pink-200 text-[10px] font-bold">
                          {inspectTarget.payment_method}
                        </Badge>
                      )}
                    </div>
                    {inspectTarget.payment_amount && (
                      <div className="text-xs font-semibold text-slate-500">
                        Total Verified Amount:{" "}
                        <span className="text-pink-600 font-bold font-mono text-sm">
                          ৳{Number(inspectTarget.payment_amount).toLocaleString("en-IN")}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-950 border border-pink-100 dark:border-slate-800">
                      <div className="text-[10px] font-bold uppercase text-slate-400">
                        Sender bKash Number
                      </div>
                      <div className="font-mono font-bold text-slate-900 dark:text-white mt-0.5">
                        {inspectTarget.payment_sender_number || "—"}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-950 border border-pink-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          Transaction ID (TrxID)
                        </div>
                        <div className="font-mono font-bold text-pink-600 mt-0.5 truncate">
                          {inspectTarget.payment_trx_id || "—"}
                        </div>
                      </div>
                      {inspectTarget.payment_trx_id && (
                        <button
                          type="button"
                          onClick={() => copyText(String(inspectTarget.payment_trx_id), "TrxID")}
                          className="text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
                          title="Copy TrxID"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-950 border border-pink-100 dark:border-slate-800">
                      <div className="text-[10px] font-bold uppercase text-slate-400">
                        Payment Screenshot / Slip
                      </div>
                      {inspectTarget.payment_screenshot ? (
                        <a
                          href={inspectTarget.payment_screenshot}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-teal-600 font-semibold mt-0.5 hover:underline"
                        >
                          <ExternalLink className="w-3 h-3" /> Open Full Slip
                        </a>
                      ) : (
                        <div className="text-slate-400 mt-0.5">Not uploaded</div>
                      )}
                    </div>
                  </div>

                  {inspectTarget.payment_screenshot && (
                    <div className="bg-white dark:bg-slate-950 rounded-xl border border-pink-100 dark:border-slate-800 p-3">
                      <div className="text-[11px] font-semibold text-pink-700 mb-2">
                        Payment Slip Preview
                      </div>
                      <img
                        src={inspectTarget.payment_screenshot}
                        alt="Payment Slip Preview"
                        className="max-h-56 mx-auto rounded-lg object-contain border border-slate-100"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* NID Card (Front) & (Back) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                  <div className="font-bold text-slate-800 dark:text-slate-200">
                    NID Card (Front)
                  </div>
                  {inspectTarget.nid_front ? (
                    <>
                      <img
                        src={inspectTarget.nid_front}
                        alt="NID Front"
                        className="w-full h-40 object-cover rounded-lg border border-slate-100 bg-slate-50"
                      />
                      <a
                        href={inspectTarget.nid_front}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-teal-600 font-semibold hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" /> Open Full Image
                      </a>
                    </>
                  ) : (
                    <div className="h-32 rounded-lg bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-slate-400">
                      Not uploaded
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                  <div className="font-bold text-slate-800 dark:text-slate-200">
                    NID Card (Back)
                  </div>
                  {inspectTarget.nid_back ? (
                    <>
                      <img
                        src={inspectTarget.nid_back}
                        alt="NID Back"
                        className="w-full h-40 object-cover rounded-lg border border-slate-100 bg-slate-50"
                      />
                      <a
                        href={inspectTarget.nid_back}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-teal-600 font-semibold hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" /> Open Full Image
                      </a>
                    </>
                  ) : (
                    <div className="h-32 rounded-lg bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-slate-400">
                      Not uploaded
                    </div>
                  )}
                </div>
              </div>

              {/* Trade License Document */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-teal-600" />
                    <span className="font-bold text-slate-900 dark:text-white">
                      Trade License Document
                    </span>
                    {inspectTarget.trade_license_doc && (
                      <Badge className="bg-pink-50 text-pink-700 border-pink-200 text-[10px] font-bold">
                        {isPdfUrl(inspectTarget.trade_license_doc) ? "PDF DOCUMENT" : "IMAGE DOCUMENT"}
                      </Badge>
                    )}
                  </div>
                  {inspectTarget.trade_license_number && (
                    <span className="font-mono text-[11px] text-slate-500">
                      Lic #: {inspectTarget.trade_license_number}
                    </span>
                  )}
                </div>

                {!inspectTarget.trade_license_doc ? (
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 text-center text-slate-400">
                    No trade license document uploaded.
                  </div>
                ) : isPdfUrl(inspectTarget.trade_license_doc) ? (
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                      <div className="w-16 h-20 rounded-md border border-slate-200 bg-white flex flex-col items-center justify-center shrink-0 text-slate-400">
                        <FileText className="w-7 h-7 text-rose-500" />
                        <span className="text-[9px] font-bold mt-1">PDF</span>
                      </div>
                      <div className="space-y-2 flex-1">
                        <div className="font-bold text-slate-900 dark:text-white">
                          Trade License Document Scan
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Uploaded as an official PDF trade license document. View full document directly or download a copy.
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <a
                            href={`/api/bizpos/pdf-proxy?url=${encodeURIComponent(inspectTarget.trade_license_doc)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#0167D6] hover:bg-blue-700 !text-white text-[11px] font-semibold transition"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> View / Read Full PDF
                          </a>
                          <a
                            href={`/api/bizpos/pdf-proxy?url=${encodeURIComponent(inspectTarget.trade_license_doc)}&download=1`}
                            download
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-semibold transition"
                          >
                            <Download className="w-3.5 h-3.5" /> Download PDF
                          </a>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowEmbeddedPdf((v) => !v)}
                      className="text-[#0167D6] font-semibold text-[11px] hover:underline cursor-pointer"
                    >
                      {showEmbeddedPdf ? "Hide Embedded PDF Viewer" : "Open Embedded PDF Viewer"}
                    </button>

                    {showEmbeddedPdf && (
                      <iframe
                        src={`/api/bizpos/pdf-proxy?url=${encodeURIComponent(inspectTarget.trade_license_doc)}`}
                        title="Trade License PDF"
                        className="w-full h-80 rounded-lg border border-slate-200"
                      />
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <img
                      src={inspectTarget.trade_license_doc}
                      alt="Trade License"
                      className="max-h-60 mx-auto rounded-lg border border-slate-100 object-contain"
                    />
                    <a
                      href={inspectTarget.trade_license_doc}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-teal-600 font-semibold hover:underline"
                    >
                      <ExternalLink className="w-3 h-3" /> Open Full Image
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Generate / Set Password Modal */}
      {passwordTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Set Password · {passwordTarget.name}
              </h3>
              <button
                type="button"
                onClick={() => setPasswordTarget(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSetPasswordSubmit} className="p-5 space-y-3 text-xs">
              <p className="text-slate-500">
                Hashes and updates both <code>businesses.password</code> and the tenant ADMIN user&apos;s password.
              </p>
              <div className="flex gap-2">
                <Input
                  value={customPassword}
                  onChange={(e) => setCustomPassword(e.target.value)}
                  placeholder="Enter password"
                  className="font-mono"
                  required
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCustomPassword(generateRandomPassword())}
                  className="cursor-pointer shrink-0"
                >
                  Regenerate
                </Button>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPasswordTarget(null)}
                  className="cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submittingAction}
                  className="bg-[#0167D6] hover:bg-blue-700 !text-white cursor-pointer"
                >
                  {submittingAction ? "Saving..." : "Save Password"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Reject Registration · {rejectTarget.name}
              </h3>
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleRejectSubmit} className="p-5 space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Rejection Reason</label>
                <textarea
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Explain why the registration was rejected (sent via email)..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 bg-white dark:bg-slate-950"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setRejectTarget(null)}
                  className="cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submittingAction}
                  className="bg-red-600 hover:bg-red-700 !text-white cursor-pointer"
                >
                  {submittingAction ? "Rejecting..." : "Confirm Reject"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
