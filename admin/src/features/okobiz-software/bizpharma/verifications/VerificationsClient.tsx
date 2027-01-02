"use client";

import React, { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, RefreshCw, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/utils/toast";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import {
  type TabKey,
  type DatePreset,
  type PharmacyVerification,
  type PendingRenewal,
  type VerificationsMetrics,
  generateRandomPassword,
} from "./types";
import { Badge } from "@/components/ui/badge";
import VerificationsTabsAndFilters from "./VerificationsTabsAndFilters";
import RenewalsTable from "./RenewalsTable";
import PharmaciesTable from "./PharmaciesTable";
import VerificationModals from "./VerificationModals";

function formatDateYMD(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function getDateRange(preset: DatePreset): { start?: string; end?: string } {
  const now = new Date();
  if (preset === "today") {
    const s = formatDateYMD(now);
    return { start: s, end: s };
  }
  if (preset === "7d") {
    const s = new Date(now.getTime() - 6 * 86400000);
    return { start: formatDateYMD(s), end: formatDateYMD(now) };
  }
  if (preset === "30d") {
    const s = new Date(now.getTime() - 29 * 86400000);
    return { start: formatDateYMD(s), end: formatDateYMD(now) };
  }
  return {};
}

function getStatusBadge(status?: string): string {
  const s = String(status || "").toUpperCase();
  if (s === "ACTIVE" || s === "APPROVED") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (s === "REJECTED") {
    return "bg-red-50 text-red-700 border-red-200";
  }
  if (s === "APPROVED_PENDING_PAYMENT") {
    return "bg-blue-50 text-[#0167D6] border-blue-200";
  }
  return "bg-amber-50 text-amber-800 border-amber-200";
}

export default function BizPharmaVerificationsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const limit = 20;

  const [activeTab, setActiveTab] = useState<TabKey>("registrations");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  const [inspectTarget, setInspectTarget] = useState<PharmacyVerification | null>(null);
  const [showTradePdf, setShowTradePdf] = useState(false);
  const [showDrugPdf, setShowDrugPdf] = useState(false);

  const [passwordTarget, setPasswordTarget] = useState<PharmacyVerification | null>(null);
  const [customPassword, setCustomPassword] = useState("");
  const [sendPasswordEmail, setSendPasswordEmail] = useState(true);

  const [rejectTarget, setRejectTarget] = useState<{
    kind: "verification" | "renewal";
    id: string;
    name: string;
  } | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [approveTarget, setApproveTarget] = useState<{
    kind: "verification" | "renewal";
    id: string;
    name: string;
    subtitle?: string;
  } | null>(null);
  const [approvalNotes, setApprovalNotes] = useState("");

  const filterParams = useMemo(
    () => ({
      page,
      limit,
      statusFilter,
      search: search.trim(),
      datePreset,
      customStart,
      customEnd,
    }),
    [page, limit, statusFilter, search, datePreset, customStart, customEnd]
  );

  const verificationsQuery = useQuery({
    queryKey: queryKeys.bizpharma.verifications(filterParams),
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", String(limit));
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (search.trim()) params.set("search", search.trim());
      if (datePreset !== "all") params.set("datePreset", datePreset);
      if (datePreset === "custom") {
        if (customStart) params.set("startDate", customStart);
        if (customEnd) params.set("endDate", customEnd);
      } else if (datePreset !== "all") {
        const range = getDateRange(datePreset);
        if (range.start) params.set("startDate", range.start);
        if (range.end) params.set("endDate", range.end);
      }
      return apiJson<{
        success: boolean;
        data?: PharmacyVerification[];
        metrics?: VerificationsMetrics;
        pagination?: { totalPages?: number };
      }>(`/api/bizpharma/verifications?${params.toString()}`);
    },
    placeholderData: keepPreviousData,
  });

  const renewalsQuery = useQuery({
    queryKey: queryKeys.bizpharma.renewals(),
    queryFn: () =>
      apiJson<{ success: boolean; data?: PendingRenewal[] }>("/api/bizpharma/pending-renewals"),
  });

  const inspectQuery = useQuery({
    queryKey: queryKeys.bizpharma.verificationDetail(inspectTarget?.id || ""),
    queryFn: () =>
      apiJson<{ success: boolean; data?: PharmacyVerification }>(
        `/api/bizpharma/verifications/${encodeURIComponent(inspectTarget!.id)}`
      ),
    enabled: Boolean(inspectTarget?.id),
  });

  useEffect(() => {
    if (inspectTarget && inspectQuery.data?.data) {
      setInspectTarget((prev) =>
        prev && prev.id === inspectTarget.id ? { ...prev, ...inspectQuery.data!.data } : prev
      );
    }
  }, [inspectQuery.data, inspectTarget?.id]);

  const pharmacies = verificationsQuery.data?.data ?? [];
  const metrics = verificationsQuery.data?.metrics ?? {};
  const totalPages = verificationsQuery.data?.pagination?.totalPages ?? 1;
  const renewals = renewalsQuery.data?.data ?? [];
  const loading = verificationsQuery.isLoading || (verificationsQuery.isFetching && !verificationsQuery.data);
  const loadingInspect = inspectQuery.isFetching;
  const apiError =
    verificationsQuery.error instanceof Error ? verificationsQuery.error.message : null;

  const loadData = () => {
    void verificationsQuery.refetch();
    void renewalsQuery.refetch();
  };

  useEffect(() => {
    setPage(1);
  }, [activeTab, statusFilter, search, datePreset, customStart, customEnd]);

  const handleTabClick = (tab: TabKey) => {
    setActiveTab(tab);
  };

  const tabItems = useMemo(() => {
    if (activeTab === "demo_requests") {
      return pharmacies.filter(
        (p) => Boolean(p.isDemo) || String(p.tier || "").toUpperCase() === "TRIAL"
      );
    }
    return pharmacies;
  }, [pharmacies, activeTab]);

  const openInspectModal = (biz: PharmacyVerification) => {
    setInspectTarget(biz);
    setShowTradePdf(false);
    setShowDrugPdf(false);
  };

  const approveMutation = useMutation({
    mutationFn: async (target: NonNullable<typeof approveTarget>) => {
      const url =
        target.kind === "renewal"
          ? `/api/bizpharma/renewals/${encodeURIComponent(target.id)}/approve`
          : `/api/bizpharma/verifications/${encodeURIComponent(target.id)}/approve`;
      const payload =
        target.kind === "verification" && approvalNotes.trim()
          ? { notes: approvalNotes.trim() }
          : {};
      return apiJson(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    },
    onSuccess: (_data, target) => {
      toast.success(
        target.kind === "renewal" ? "Subscription renewal approved" : `Approved ${target.name}`
      );
      setApproveTarget(null);
      setApprovalNotes("");
      void queryClient.invalidateQueries({ queryKey: queryKeys.bizpharma.all });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to approve request");
    },
  });

  const passwordMutation = useMutation({
    mutationFn: async (target: PharmacyVerification) =>
      apiJson(`/api/bizpharma/verifications/${encodeURIComponent(target.id)}/generate-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password: customPassword.trim() || undefined,
          sendEmail: sendPasswordEmail,
        }),
      }),
    onSuccess: (_data, target) => {
      toast.success(`Password updated for ${target.name}`);
      setPasswordTarget(null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.bizpharma.all });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to generate password");
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (target: NonNullable<typeof rejectTarget>) => {
      const url =
        target.kind === "renewal"
          ? `/api/bizpharma/renewals/${encodeURIComponent(target.id)}/reject`
          : `/api/bizpharma/verifications/${encodeURIComponent(target.id)}/reject`;
      return apiJson(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: rejectionReason.trim() }),
      });
    },
    onSuccess: (_data, target) => {
      toast.success(`Rejected ${target.name}`);
      setRejectTarget(null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.bizpharma.all });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to reject request");
    },
  });

  const submittingAction =
    approveMutation.isPending || passwordMutation.isPending || rejectMutation.isPending;

  const handleApproveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!approveTarget) return;
    approveMutation.mutate(approveTarget);
  };

  const handleGeneratePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordTarget) return;
    passwordMutation.mutate(passwordTarget);
  };

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    rejectMutation.mutate(rejectTarget);
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied`);
  };

  return (
    <div className="space-y-5 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 shadow-2xs">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0167D6] border border-blue-200 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                BizPharma Pending Approvals &amp; KYC
              </h1>
              <Badge className="bg-amber-50 text-amber-800 border-amber-200 text-[10px] font-bold">
                {metrics.pendingReview ?? 0} New
              </Badge>
              <Badge className="bg-pink-50 text-pink-700 border-pink-200 text-[10px] font-bold">
                {renewals.length} Renewals
              </Badge>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Review pharmacy NID, Trade License, Drug License, payment submissions, and subscription renewals.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadData}
          className="h-9 text-xs cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh All
        </Button>
      </div>

      {apiError && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">BizPharma Backend Connection Notice</div>
            <div className="mt-0.5">{apiError}</div>
          </div>
        </div>
      )}

      <VerificationsTabsAndFilters
        activeTab={activeTab}
        onTabClick={handleTabClick}
        registrationsCount={metrics.total ?? pharmacies.length}
        demoCount={
          pharmacies.filter(
            (p) => Boolean(p.isDemo) || String(p.tier || "").toUpperCase() === "TRIAL"
          ).length
        }
        renewalsCount={renewals.length}
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        datePreset={datePreset}
        onDatePresetChange={setDatePreset}
        customStart={customStart}
        onCustomStartChange={setCustomStart}
        customEnd={customEnd}
        onCustomEndChange={setCustomEnd}
      />

      {activeTab === "renewals" ? (
        <RenewalsTable
          renewals={renewals}
          submittingAction={submittingAction}
          onApproveRenewal={(ren) => {
            setApproveTarget({
              kind: "renewal",
              id: ren.id,
              name: ren.tenant?.name || "Renewal",
              subtitle: `${ren.plan?.name || ren.type || "Renewal"} · ৳${Number(ren.amount || 0).toLocaleString("en-IN")}`,
            });
            setApprovalNotes("");
          }}
          onRejectRenewal={(ren) => {
            setRejectTarget({ kind: "renewal", id: ren.id, name: ren.tenant?.name || "Renewal" });
            setRejectionReason("");
          }}
        />
      ) : (
        <PharmaciesTable
          loading={loading}
          tabItems={tabItems}
          page={page}
          limit={limit}
          totalPages={totalPages}
          totalItems={activeTab === "demo_requests" ? tabItems.length : (metrics.total ?? tabItems.length)}
          submittingAction={submittingAction}
          getStatusBadge={getStatusBadge}
          onPageChange={setPage}
          onInspect={openInspectModal}
          onOpenPassword={(biz) => {
            setPasswordTarget(biz);
            setCustomPassword(biz.generatedPassword || generateRandomPassword());
            setSendPasswordEmail(true);
          }}
          onApprove={(biz) => {
            setApproveTarget({
              kind: "verification",
              id: biz.id,
              name: biz.name,
              subtitle: biz.email || biz.phone || undefined,
            });
            setApprovalNotes("");
          }}
          onReject={(biz) => {
            setRejectTarget({ kind: "verification", id: biz.id, name: biz.name });
            setRejectionReason("");
          }}
        />
      )}

      <VerificationModals
        inspectTarget={inspectTarget}
        loadingInspect={loadingInspect}
        showTradePdf={showTradePdf}
        setShowTradePdf={setShowTradePdf}
        showDrugPdf={showDrugPdf}
        setShowDrugPdf={setShowDrugPdf}
        onCloseInspect={() => setInspectTarget(null)}
        copyText={copyText}
        passwordTarget={passwordTarget}
        customPassword={customPassword}
        setCustomPassword={setCustomPassword}
        sendPasswordEmail={sendPasswordEmail}
        setSendPasswordEmail={setSendPasswordEmail}
        onClosePassword={() => setPasswordTarget(null)}
        onSubmitPassword={handleGeneratePasswordSubmit}
        rejectTarget={rejectTarget}
        rejectionReason={rejectionReason}
        setRejectionReason={setRejectionReason}
        onCloseReject={() => setRejectTarget(null)}
        onSubmitReject={handleRejectSubmit}
        approveTarget={approveTarget}
        approvalNotes={approvalNotes}
        setApprovalNotes={setApprovalNotes}
        onCloseApprove={() => setApproveTarget(null)}
        onSubmitApprove={handleApproveSubmit}
        submittingAction={submittingAction}
      />
    </div>
  );
}
