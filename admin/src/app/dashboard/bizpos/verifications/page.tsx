"use client";

import React, { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import {
  ShieldCheck,
  Search,
  RefreshCw,
  Calendar,
  AlertCircle,
  PlayCircle,
  CreditCard,
  Receipt,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "@/lib/utils/toast";
import { confirmAction } from "@/lib/utils/confirm";
import { paginateList } from "@/components/crm/crm-ui";
import {
  type TabKey,
  type DatePreset,
  type BusinessRecord,
  getDateRange,
} from "./types";
import BizPosVerificationTable from "./BizPosVerificationTable";
import BizPosVerificationModals from "./BizPosVerificationModals";

export default function BizPosVerificationsPage() {
  const queryClient = useQueryClient();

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

  const filterParams = useMemo(
    () => ({ activeTab, statusFilter, search: search.trim(), datePreset, customStart, customEnd }),
    [activeTab, statusFilter, search, datePreset, customStart, customEnd]
  );

  const countsQuery = useQuery({
    queryKey: queryKeys.bizpos.verificationsCounts(),
    queryFn: () =>
      apiJson<{ success: boolean; data?: BusinessRecord[] }>("/api/bizpos/verifications?status=ALL"),
  });

  const verificationsQuery = useQuery({
    queryKey: queryKeys.bizpos.verifications(filterParams),
    queryFn: async () => {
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

      return apiJson<{ success: boolean; data?: BusinessRecord[] }>(
        `/api/bizpos/verifications?${params.toString()}`
      );
    },
    placeholderData: keepPreviousData,
  });

  const allForCounts = countsQuery.data?.data ?? [];
  const businesses = verificationsQuery.data?.data ?? [];
  const loading = verificationsQuery.isLoading || (verificationsQuery.isFetching && !verificationsQuery.data);
  const apiError = verificationsQuery.error instanceof Error ? verificationsQuery.error.message : null;

  const loadVerifications = () => {
    void verificationsQuery.refetch();
  };
  const loadTabCounts = () => {
    void countsQuery.refetch();
  };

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

  const actionMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiJson("/api/bizpos/verifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["bizpos", "verifications"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number | string) =>
      apiJson(`/api/bizpos/verifications?id=${encodeURIComponent(String(id))}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      toast.success("Business registration deleted permanently");
      void queryClient.invalidateQueries({ queryKey: ["bizpos", "verifications"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to delete business");
    },
  });

  const submittingAction = actionMutation.isPending || deleteMutation.isPending;

  const handleApprove = async (biz: BusinessRecord) => {
    const ok = await confirmAction({
      title: "Approve Registration",
      description: `Approve "${biz.name || biz.id}" and activate its subscription?`,
      confirmLabel: "Approve & Activate",
      variant: "success",
    });
    if (!ok) return;
    try {
      await actionMutation.mutateAsync({
        businessId: biz.id,
        action: "APPROVE",
        trialDays: biz.plan?.trial_days || 14,
      });
      toast.success(`Approved ${biz.name || "business"} & sent activation email`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to approve business");
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    try {
      await actionMutation.mutateAsync({
        businessId: rejectTarget.id,
        action: "REJECT",
        rejectionReason: rejectionReason.trim() || "Verification requirements not met",
      });
      toast.success(`Rejected ${rejectTarget.name || "business"}`);
      setRejectTarget(null);
      setRejectionReason("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reject business");
    }
  };

  const handleSetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordTarget || !customPassword.trim()) {
      toast.error("Please enter or generate a password");
      return;
    }
    try {
      await actionMutation.mutateAsync({
        businessId: passwordTarget.id,
        action: "SET_PASSWORD",
        password: customPassword.trim(),
      });
      toast.success(`Password updated for ${passwordTarget.name || "business"}`);
      setPasswordTarget(null);
      setCustomPassword("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to set password");
    }
  };

  const handleDelete = async (biz: BusinessRecord) => {
    const ok = await confirmAction({
      title: "Delete Business Registration",
      description: `Permanently delete "${biz.name || biz.id}" and all related data? This cannot be undone.`,
      confirmLabel: "Delete Permanently",
      variant: "danger",
    });
    if (!ok) return;
    deleteMutation.mutate(biz.id);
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
      <BizPosVerificationTable
        loading={loading}
        pagination={pagination}
        submittingAction={submittingAction}
        getStatusBadge={getStatusBadge}
        setCurrentPage={setCurrentPage}
        setInspectTarget={setInspectTarget}
        setShowEmbeddedPdf={setShowEmbeddedPdf}
        setPasswordTarget={setPasswordTarget}
        setCustomPassword={setCustomPassword}
        handleApprove={handleApprove}
        setRejectTarget={setRejectTarget}
        setRejectionReason={setRejectionReason}
        handleDelete={handleDelete}
      />

      <BizPosVerificationModals
        inspectTarget={inspectTarget}
        setInspectTarget={setInspectTarget}
        showEmbeddedPdf={showEmbeddedPdf}
        setShowEmbeddedPdf={setShowEmbeddedPdf}
        copyText={copyText}
        passwordTarget={passwordTarget}
        setPasswordTarget={setPasswordTarget}
        customPassword={customPassword}
        setCustomPassword={setCustomPassword}
        handleSetPassword={handleSetPasswordSubmit}
        rejectTarget={rejectTarget}
        setRejectTarget={setRejectTarget}
        rejectionReason={rejectionReason}
        setRejectionReason={setRejectionReason}
        handleReject={handleRejectSubmit}
        submittingAction={submittingAction}
      />
    </div>
  );
}
