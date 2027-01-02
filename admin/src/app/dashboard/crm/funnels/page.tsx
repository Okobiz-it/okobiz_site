"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import {
  GitBranch,
  LayoutGrid,
  List,
  Calendar,
  TrendingUp,
  FolderKanban,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/lib/utils/toast";
import {
  CrmCustomer,
  CrmSalesman,
  FUNNEL_STAGES,
  FunnelStageCode,
} from "@/types/crm";
import {
  CrmAvatar,
  CrmPageHeader,
  CrmPagination,
  paginateList,
  RygPill,
  STAGE_ACCENTS,
} from "@/components/crm/crm-ui";

const BOARD_STAGES: FunnelStageCode[] = [
  "Suspect",
  "Prospect",
  "C0",
  "C1",
  "C2",
  "C3",
  "Lost",
  "Fraud",
  "UM",
];

function getStageBadgeClass(stage: FunnelStageCode): string {
  const accent = STAGE_ACCENTS[stage];
  return accent?.pill || "bg-slate-100 text-slate-700 border-slate-200";
}

export default function SalesPipelinePage() {
  const queryClient = useQueryClient();
  const [salesmanFilter, setSalesmanFilter] = useState("ALL");
  const [selectedStage, setSelectedStage] = useState<FunnelStageCode | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "board">("list");
  const [currentPage, setCurrentPage] = useState(1);

  const customersQuery = useQuery({
    queryKey: queryKeys.crm.customers(),
    queryFn: () => apiJson<{ success: boolean; data?: CrmCustomer[] }>("/api/crm/customers"),
  });
  const salesmenQuery = useQuery({
    queryKey: queryKeys.crm.salesmen(),
    queryFn: () => apiJson<{ success: boolean; data?: CrmSalesman[] }>("/api/crm/salesmen"),
  });

  const customers = customersQuery.data?.data ?? [];
  const salesmen = salesmenQuery.data?.data ?? [];
  const loading = customersQuery.isLoading || salesmenQuery.isLoading;

  const visibleEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customers.filter((c) => {
      if (salesmanFilter !== "ALL" && c.assigned_salesman_id !== salesmanFilter) return false;
      if (selectedStage !== "ALL" && c.funnel_stage !== selectedStage) return false;
      if (q) {
        const hay = `${c.customer_code} ${c.customer_name} ${c.company_name || ""} ${c.software_interest || ""} ${c.assigned_salesman_name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [customers, salesmanFilter, selectedStage, searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [salesmanFilter, selectedStage, searchQuery, viewMode]);

  const pagination = useMemo(
    () => paginateList(visibleEntries, currentPage, 20),
    [visibleEntries, currentPage]
  );

  const salespersonSummary = useMemo(() => {
    const map = new Map<
      string,
      { id: string; name: string; count: number; totalValue: number; c3Count: number }
    >();
    for (const c of customers) {
      const key = c.assigned_salesman_id || c.assigned_salesman_name || "Unassigned";
      const prev = map.get(key) || {
        id: key,
        name: c.assigned_salesman_name || "Unassigned",
        count: 0,
        totalValue: 0,
        c3Count: 0,
      };
      prev.count += 1;
      prev.totalValue += Number(c.deal_value || 0);
      if (c.funnel_stage === "C3") prev.c3Count += 1;
      map.set(key, prev);
    }
    return Array.from(map.values()).sort((a, b) => b.totalValue - a.totalValue);
  }, [customers]);

  const stageMutation = useMutation({
    mutationFn: ({ customer, nextStage }: { customer: CrmCustomer; nextStage: FunnelStageCode }) =>
      apiJson(`/api/crm/customers/${encodeURIComponent(String(customer._id))}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          funnel_stage: nextStage,
          stage_note: `Moved ${customer.funnel_stage} → ${nextStage}`,
        }),
      }),
    onSuccess: (_data, { customer, nextStage }) => {
      toast.success(`${customer.customer_name} (${customer.software_interest || "Project"}) moved to ${nextStage}`);
      void queryClient.invalidateQueries({ queryKey: queryKeys.crm.all });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to update stage");
    },
  });

  const handleStageChange = (customer: CrmCustomer, nextStage: FunnelStageCode) => {
    if (customer.funnel_stage === nextStage) return;
    stageMutation.mutate({ customer, nextStage });
  };

  const totalPipelineValue = useMemo(
    () =>
      visibleEntries
        .filter((c) => c.funnel_stage !== "Lost" && c.funnel_stage !== "Fraud")
        .reduce((acc, c) => acc + Number(c.deal_value || 0), 0),
    [visibleEntries]
  );

  return (
    <div className="space-y-5 w-full">
      <CrmPageHeader
        icon={GitBranch}
        title="Sales Pipeline"
        subtitle="Each customer-project entry progresses independently through Suspect → Prospect → C0 → C1 → C2 → C3 (or Lost / Fraud / UM)."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition ${
                  viewMode === "list"
                    ? "bg-blue-50 text-[#0167D6]"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <List className="w-3.5 h-3.5" /> List
              </button>
              <button
                type="button"
                onClick={() => setViewMode("board")}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition ${
                  viewMode === "board"
                    ? "bg-blue-50 text-[#0167D6]"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Board
              </button>
            </div>

            <select
              value={salesmanFilter}
              onChange={(e) => setSalesmanFilter(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              <option value="ALL">All Salespersons</option>
              {salesmen.map((s) => (
                <option key={String(s._id)} value={String(s._id)}>
                  {s.name}
                </option>
              ))}
            </select>

            <Link href="/dashboard/crm/projects">
              <Button variant="outline" size="sm" className="h-9 text-xs cursor-pointer">
                <FolderKanban className="w-3.5 h-3.5 mr-1.5" /> Projects
              </Button>
            </Link>
          </div>
        }
      />

      {/* Salesperson Performance & Pipeline Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Active Pipeline Value
              </div>
              <div className="text-lg font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                ৳ {totalPipelineValue.toLocaleString("en-IN")}
              </div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#0167D6] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </CardContent>
        </Card>
        {salespersonSummary.slice(0, 3).map((sp) => (
          <Card
            key={sp.id}
            className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs"
          >
            <CardContent className="p-4 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                  {sp.name}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {sp.count} entr{sp.count === 1 ? "y" : "ies"} ·{" "}
                  <span className="text-emerald-600 font-semibold">
                    {sp.c3Count} C3
                  </span>
                </div>
              </div>
              <div className="text-right font-mono text-xs font-bold text-[#0167D6] shrink-0">
                ৳ {sp.totalValue.toLocaleString("en-IN")}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Stage Filter Strip + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedStage("ALL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              selectedStage === "ALL"
                ? "bg-[#0167D6] text-white shadow-xs"
                : "bg-white dark:bg-slate-900 text-slate-600 border border-slate-200 dark:border-slate-800 hover:bg-slate-50"
            }`}
          >
            All ({customers.length})
          </button>
          {FUNNEL_STAGES.map((st) => {
            const count = customers.filter((c) => c.funnel_stage === st.code).length;
            const active = selectedStage === st.code;
            return (
              <button
                key={st.code}
                type="button"
                onClick={() => setSelectedStage(st.code)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? "bg-[#0167D6] text-white shadow-xs"
                    : "bg-white dark:bg-slate-900 text-slate-600 border border-slate-200 dark:border-slate-800 hover:bg-slate-50"
                }`}
              >
                <span>{st.shortTitle}</span>
                <span
                  className={`px-1.5 rounded text-[10px] font-bold ${
                    active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search customer, project, owner..."
          className="sm:w-64 h-9 text-xs bg-white dark:bg-slate-900"
        />
      </div>

      {/* LIST VIEW (DEFAULT, 20 PER PAGE) */}
      {viewMode === "list" && (
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50/90 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3 px-4">Customer Entry</th>
                  <th className="py-3 px-3">Project / Requirements</th>
                  <th className="py-3 px-3">Lead Stage</th>
                  <th className="py-3 px-3">R / Y / G</th>
                  <th className="py-3 px-3">Salesperson</th>
                  <th className="py-3 px-3 text-right">Deal Value</th>
                  <th className="py-3 px-4">Next Follow-up</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400">
                      Loading pipeline entries...
                    </td>
                  </tr>
                ) : pagination.pageItems.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400">
                      No pipeline entries match your filter.
                    </td>
                  </tr>
                ) : (
                  pagination.pageItems.map((c) => (
                    <tr
                      key={String(c._id)}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition"
                    >
                      <td className="py-3 px-4">
                        <Link
                          href={`/dashboard/crm/customers/${encodeURIComponent(
                            String(c._id)
                          )}`}
                          className="flex items-center gap-2.5 hover:text-[#0167D6] transition"
                        >
                          <CrmAvatar name={c.customer_name} size="sm" tone="blue" />
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white">
                              {c.customer_name}
                            </div>
                            <div className="font-mono text-[10px] text-[#0167D6]">
                              {c.customer_code} · {c.phone}
                            </div>
                          </div>
                        </Link>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-slate-800 dark:text-slate-200 max-w-[240px] truncate">
                          {c.software_interest || "Custom Software"}
                        </div>
                        {c.city && (
                          <div className="text-[10px] text-slate-400">{c.city}</div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={c.funnel_stage}
                          onChange={(e) =>
                            handleStageChange(c, e.target.value as FunnelStageCode)
                          }
                          className={`h-7 rounded-full border px-2.5 text-[11px] font-semibold cursor-pointer ${getStageBadgeClass(
                            c.funnel_stage
                          )}`}
                        >
                          {FUNNEL_STAGES.map((st) => (
                            <option key={st.code} value={st.code}>
                              {st.shortTitle}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-3">
                        <RygPill code={c.payment_tier_ryg} compact />
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-700 dark:text-slate-300">
                        {c.assigned_salesman_name}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                        ৳ {(c.deal_value || 0).toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {c.next_touch_date ? (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            {c.next_touch_date}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))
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
            itemLabel="entries"
            onPageChange={setCurrentPage}
          />
        </Card>
      )}

      {/* BOARD VIEW */}
      {viewMode === "board" && (
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-3">
          {BOARD_STAGES.map((stageCode) => {
            const stageItems = visibleEntries.filter(
              (c) => c.funnel_stage === stageCode
            );
            const stageValue = stageItems.reduce(
              (acc, c) => acc + Number(c.deal_value || 0),
              0
            );
            return (
              <div
                key={stageCode}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 flex flex-col gap-2.5 min-h-[300px]"
              >
                <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-slate-800 pb-2">
                  <div>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-bold ${getStageBadgeClass(
                        stageCode
                      )}`}
                    >
                      {stageCode}
                    </span>
                    <div className="text-[11px] font-mono font-bold text-slate-600 dark:text-slate-300 mt-1">
                      ৳ {stageValue.toLocaleString("en-IN")}
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-400">
                    {stageItems.length}
                  </span>
                </div>

                <div className="space-y-2">
                  {stageItems.map((c) => (
                    <Card
                      key={String(c._id)}
                      className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg shadow-2xs"
                    >
                      <CardContent className="p-3 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-bold text-[#0167D6]">
                            {c.customer_code}
                          </span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            ৳ {(c.deal_value || 0).toLocaleString("en-IN")}
                          </span>
                        </div>
                        <Link
                          href={`/dashboard/crm/customers/${encodeURIComponent(
                            String(c._id)
                          )}`}
                          className="font-bold text-slate-900 dark:text-white hover:text-[#0167D6] block leading-snug"
                        >
                          {c.customer_name}
                        </Link>
                        <div className="text-[11px] text-slate-500 truncate">
                          {c.software_interest || "Custom Software"}
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span>{c.assigned_salesman_name}</span>
                          <span>{c.next_touch_date || "—"}</span>
                        </div>
                        <select
                          value={c.funnel_stage}
                          onChange={(e) =>
                            handleStageChange(c, e.target.value as FunnelStageCode)
                          }
                          className="w-full h-7 rounded-md border border-slate-200 dark:border-slate-800 px-2 text-[11px] bg-slate-50 dark:bg-slate-950"
                        >
                          {FUNNEL_STAGES.map((st) => (
                            <option key={st.code} value={st.code}>
                              Move: {st.shortTitle}
                            </option>
                          ))}
                        </select>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
