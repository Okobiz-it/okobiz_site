"use client";

import React, { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  Search,
  Calendar,
  Building2,
  PlayCircle,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { toast } from "@/lib/utils/toast";
import { paginateList } from "@/components/crm/crm-ui";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import {
  type RestaurantVerification,
  type RestobizTabKey,
  type RestobizTimeframe,
  getRestaurantId,
} from "./types";
import RestobizVerificationsTable from "./RestobizVerificationsTable";
import RestobizVerificationModals from "./RestobizVerificationModals";

export default function RestobizVerificationsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<RestobizTabKey>("registrations");
  const [search, setSearch] = useState("");
  const [timeframe, setTimeframe] = useState<RestobizTimeframe>("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);

  const [inspectTarget, setInspectTarget] = useState<RestaurantVerification | null>(null);
  const [showTradePdf, setShowTradePdf] = useState(false);
  const [showDrugPdf, setShowDrugPdf] = useState(false);

  const [approveTarget, setApproveTarget] = useState<RestaurantVerification | null>(null);
  const [approvePassword, setApprovePassword] = useState("");

  const [rejectTarget, setRejectTarget] = useState<RestaurantVerification | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const filterParams = useMemo(
    () => ({ search: search.trim(), timeframe, startDate, endDate }),
    [search, timeframe, startDate, endDate]
  );

  const verificationsQuery = useQuery({
    queryKey: queryKeys.restobiz.verifications(filterParams),
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("timeframe", timeframe);
      if (search.trim()) params.set("search", search.trim());
      if (timeframe === "custom") {
        if (startDate) params.set("startDate", startDate);
        if (endDate) params.set("endDate", endDate);
      }
      return apiJson<{
        success: boolean;
        data?: { items?: RestaurantVerification[]; demoCount?: number };
      }>(`/api/restobiz/verifications?${params.toString()}`);
    },
    placeholderData: keepPreviousData,
  });

  const allItems = verificationsQuery.data?.data?.items ?? [];
  const demoCount = verificationsQuery.data?.data?.demoCount ?? allItems.filter((r) => r.is_demo).length;
  const paidCount = allItems.filter((r) => !r.is_demo).length;
  const loading = verificationsQuery.isLoading || (verificationsQuery.isFetching && !verificationsQuery.data);
  const apiError = verificationsQuery.error instanceof Error ? verificationsQuery.error.message : null;

  const filteredItems = useMemo(() => {
    if (activeTab === "demo_requests") return allItems.filter((r) => Boolean(r.is_demo));
    if (activeTab === "paid") return allItems.filter((r) => !r.is_demo);
    return allItems;
  }, [allItems, activeTab]);

  useEffect(() => {
    setPage(1);
  }, [activeTab, search, timeframe, startDate, endDate]);

  const pagination = useMemo(() => paginateList(filteredItems, page, 20), [filteredItems, page]);

  const approveMutation = useMutation({
    mutationFn: ({ id, password }: { id: string; password?: string }) =>
      apiJson<{ success: boolean; message?: string; data?: { emailSent?: boolean } }>(
        `/api/restobiz/verifications/${encodeURIComponent(id)}/approve`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(password ? { password } : {}),
        }
      ),
    onSuccess: (json) => {
      if (json.data?.emailSent === false) {
        toast.warning(
          `Approved ${approveTarget?.name || "restaurant"}, but the activation email could not be sent. Please share credentials via WhatsApp.`
        );
      } else {
        toast.success(json.message || `Approved ${approveTarget?.name || "restaurant"}`);
      }
      setApproveTarget(null);
      setApprovePassword("");
      setInspectTarget(null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.restobiz.all });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to approve restaurant");
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      apiJson<{ success: boolean; message?: string }>(
        `/api/restobiz/verifications/${encodeURIComponent(id)}/reject`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason }),
        }
      ),
    onSuccess: (json) => {
      toast.warning(json.message || `Rejected ${rejectTarget?.name || "restaurant"}`);
      setRejectTarget(null);
      setRejectionReason("");
      void queryClient.invalidateQueries({ queryKey: queryKeys.restobiz.all });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to reject restaurant");
    },
  });

  const submitting = approveMutation.isPending || rejectMutation.isPending;

  const handleApproveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!approveTarget) return;
    const pwd = approvePassword.trim();
    if (pwd && pwd.length < 6) {
      toast.error("Password must be at least 6 characters if provided.");
      return;
    }
    approveMutation.mutate({ id: getRestaurantId(approveTarget), password: pwd || undefined });
  };

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    rejectMutation.mutate({ id: getRestaurantId(rejectTarget), reason: rejectionReason.trim() });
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
                Restobiz Pending Approvals &amp; KYC
              </h1>
              <Badge className="bg-amber-50 text-amber-800 border-amber-200 text-[10px] font-bold">
                {paidCount} Paid
              </Badge>
              <Badge className="bg-blue-50 text-[#0167D6] border-blue-200 text-[10px] font-bold">
                {demoCount} Demo
              </Badge>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Review restaurant NID, Trade License, Food/Drug License, and payment submissions.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => void verificationsQuery.refetch()}
          className="h-9 text-xs cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
        </Button>
      </div>

      {apiError && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Restobiz Backend Connection Notice</div>
            <div className="mt-0.5">{apiError}</div>
          </div>
        </div>
      )}

      <div className="flex items-center gap-5 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab("demo_requests")}
          className={`pb-2.5 px-1 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap border-b-2 transition cursor-pointer ${
            activeTab === "demo_requests"
              ? "border-[#0167D6] text-[#0167D6]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <PlayCircle className="w-3.5 h-3.5" /> Free Demo Requests
          <span className="ml-1 px-1.5 py-0.5 rounded-full bg-blue-100 text-[#0167D6] text-[10px] font-bold">
            {demoCount}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("paid")}
          className={`pb-2.5 px-1 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap border-b-2 transition cursor-pointer ${
            activeTab === "paid"
              ? "border-[#0167D6] text-[#0167D6]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" /> Paid Plan Subscriptions
          <span className="ml-1 px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
            {paidCount}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("registrations")}
          className={`pb-2.5 px-1 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap border-b-2 transition cursor-pointer ${
            activeTab === "registrations"
              ? "border-[#0167D6] text-[#0167D6]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <Building2 className="w-3.5 h-3.5" /> All Pending Registrations
          <span className="ml-1 px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
            {allItems.length}
          </span>
        </button>
      </div>

      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs p-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search restaurant, owner, email, phone, NID..."
              className="pl-9 h-9 text-xs bg-white dark:bg-slate-950"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-slate-500 font-semibold flex items-center gap-1 mr-1">
              <Calendar className="w-3.5 h-3.5" /> TIMEFRAME:
            </span>
            {(
              [
                { key: "all", label: "All" },
                { key: "today", label: "Today" },
                { key: "yesterday", label: "Yesterday" },
                { key: "this_month", label: "This Month" },
                { key: "last_month", label: "Last Month" },
                { key: "this_year", label: "This Year" },
                { key: "custom", label: "Custom" },
              ] as { key: RestobizTimeframe; label: string }[]
            ).map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTimeframe(t.key)}
                className={`px-2.5 py-1.5 rounded-md font-semibold transition cursor-pointer ${
                  timeframe === t.key
                    ? "bg-[#0167D6] !text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                }`}
              >
                {t.label}
              </button>
            ))}
            {timeframe === "custom" && (
              <div className="flex items-center gap-1.5 ml-1">
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="h-7 text-[11px] w-32" />
                <span className="text-slate-400">–</span>
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="h-7 text-[11px] w-32" />
              </div>
            )}
          </div>
        </div>
      </Card>

      <RestobizVerificationsTable
        loading={loading}
        items={pagination.pageItems}
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        startIndex={pagination.startIndex}
        endIndex={pagination.endIndex}
        submitting={submitting}
        onPageChange={setPage}
        onInspect={(r) => {
          setInspectTarget(r);
          setShowTradePdf(false);
          setShowDrugPdf(false);
        }}
        onApprove={(r) => {
          setApproveTarget(r);
          setApprovePassword("");
        }}
        onReject={(r) => {
          setRejectTarget(r);
          setRejectionReason("");
        }}
      />

      <RestobizVerificationModals
        inspectTarget={inspectTarget}
        showTradePdf={showTradePdf}
        setShowTradePdf={setShowTradePdf}
        showDrugPdf={showDrugPdf}
        setShowDrugPdf={setShowDrugPdf}
        onCloseInspect={() => setInspectTarget(null)}
        onApproveFromInspect={(r) => {
          setInspectTarget(null);
          setApproveTarget(r);
          setApprovePassword("");
        }}
        onRejectFromInspect={(r) => {
          setInspectTarget(null);
          setRejectTarget(r);
          setRejectionReason("");
        }}
        copyText={copyText}
        approveTarget={approveTarget}
        approvePassword={approvePassword}
        setApprovePassword={setApprovePassword}
        onCloseApprove={() => setApproveTarget(null)}
        onSubmitApprove={handleApproveSubmit}
        rejectTarget={rejectTarget}
        rejectionReason={rejectionReason}
        setRejectionReason={setRejectionReason}
        onCloseReject={() => setRejectTarget(null)}
        onSubmitReject={handleRejectSubmit}
        submitting={submitting}
      />
    </div>
  );
}
