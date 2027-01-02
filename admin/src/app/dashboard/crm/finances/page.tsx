"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import { Wallet, Coins, CheckCircle2, AlertCircle, Repeat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/lib/utils/toast";
import { CrmCustomer, PAYMENT_RYG_META, PaymentLikelihoodRYG } from "@/types/crm";
import { CrmAvatar, CrmPageHeader, CrmPagination, paginateList, RygPill } from "@/components/crm/crm-ui";

export default function CrmFinancesRygPage() {
  const queryClient = useQueryClient();
  const [rygFilter, setRygFilter] = useState<"ALL" | PaymentLikelihoodRYG>("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  const customersQuery = useQuery({
    queryKey: queryKeys.crm.customers(),
    queryFn: () => apiJson<{ success: boolean; data?: CrmCustomer[] }>("/api/crm/customers"),
  });
  const customers = customersQuery.data?.data ?? [];
  const loading = customersQuery.isLoading;

  const filtered = useMemo(() => {
    return customers.filter((c) => rygFilter === "ALL" || c.payment_tier_ryg === rygFilter);
  }, [customers, rygFilter]);

  const pagination = useMemo(
    () => paginateList(filtered, currentPage, 20),
    [filtered, currentPage]
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [rygFilter]);

  const totals = useMemo(() => {
    const dueByRyg = { G: 0, Y: 0, R: 0 };
    const countByRyg = { G: 0, Y: 0, R: 0 };
    let deal = 0;
    let paid = 0;
    let due = 0;
    let amc = 0;

    for (const c of customers) {
      deal += Number(c.deal_value) || 0;
      paid += Number(c.paid_amount) || 0;
      const d = Number(c.due_amount) || 0;
      due += d;
      if (c.funnel_stage === "C3") amc += Number(c.recurring_amc_monthly) || 0;
      const key = c.payment_tier_ryg || "Y";
      dueByRyg[key] = (dueByRyg[key] || 0) + d;
      countByRyg[key] = (countByRyg[key] || 0) + 1;
    }
    return { deal, paid, due, amc, dueByRyg, countByRyg };
  }, [customers]);

  const updateCustomerMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Record<string, unknown> }) =>
      apiJson(`/api/crm/customers/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.crm.all });
    },
  });

  const handleRygChange = (c: CrmCustomer, ryg: PaymentLikelihoodRYG) => {
    updateCustomerMutation.mutate(
      { id: String(c._id), body: { payment_tier_ryg: ryg } },
      { onSuccess: () => toast.success(`Payment status set to ${ryg}`) }
    );
  };

  const handleQuickPayment = (c: CrmCustomer) => {
    const raw = window.prompt(
      `Record payment received from ${c.customer_name} (Current Due: ৳${c.due_amount}):`,
      String(c.due_amount || 0)
    );
    if (!raw) return;
    const amt = Number(raw);
    if (isNaN(amt) || amt <= 0) return;

    const newPaid = Number(c.paid_amount || 0) + amt;
    const entry = {
      id: `pay-${Date.now()}`,
      amount: amt,
      date: new Date().toISOString().slice(0, 10),
      method: "Bank",
      note: "Collected via CRM Finances ledger",
    };

    updateCustomerMutation.mutate(
      {
        id: String(c._id),
        body: { paid_amount: newPaid, payment_history: [entry, ...(c.payment_history || [])] },
      },
      { onSuccess: () => toast.success(`Recorded ৳${amt.toLocaleString("en-IN")} payment`) }
    );
  };

  const borderAccents: Record<PaymentLikelihoodRYG, string> = {
    G: "border-l-4 border-l-emerald-500",
    Y: "border-l-4 border-l-amber-500",
    R: "border-l-4 border-l-rose-500",
  };

  return (
    <div className="space-y-5 w-full">
      <CrmPageHeader
        icon={Wallet}
        title="Customer Finances & R / Y / G Monthly Split"
        subtitle="Track contract deal values, collected revenue, monthly AMC retainers & R/Y/G monthly payment expectations"
      />

      {/* Top Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div><p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Contract Value</p><h3 className="text-xl font-bold font-mono mt-1">৳ {totals.deal.toLocaleString("en-IN")}</h3></div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0167D6] flex items-center justify-center"><Coins className="w-5 h-5" /></div>
          </CardContent>
        </Card>
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div><p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Collected</p><h3 className="text-xl font-bold font-mono text-emerald-600 mt-1">৳ {totals.paid.toLocaleString("en-IN")}</h3></div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><CheckCircle2 className="w-5 h-5" /></div>
          </CardContent>
        </Card>
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div><p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Due Receivable</p><h3 className="text-xl font-bold font-mono text-amber-600 mt-1">৳ {totals.due.toLocaleString("en-IN")}</h3></div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><AlertCircle className="w-5 h-5" /></div>
          </CardContent>
        </Card>
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div><p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">C3 Monthly AMC</p><h3 className="text-xl font-bold font-mono text-indigo-600 mt-1">৳ {totals.amc.toLocaleString("en-IN")}/mo</h3></div>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><Repeat className="w-5 h-5" /></div>
          </CardContent>
        </Card>
      </div>

      {/* R / Y / G Monthly Split Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(["G", "Y", "R"] as PaymentLikelihoodRYG[]).map((code) => {
          const meta = PAYMENT_RYG_META[code];
          const active = rygFilter === code;
          return (
            <button
              key={code}
              type="button"
              onClick={() => setRygFilter(active ? "ALL" : code)}
              className={`p-4 rounded-xl border text-left transition cursor-pointer ${borderAccents[code]} ${
                active ? "ring-2 ring-[#0167D6]" : ""
              } bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 shadow-2xs hover:shadow-md`}
            >
              <div className="flex items-center justify-between">
                <RygPill code={code} />
                <span className="text-[11px] font-semibold text-slate-500">{totals.countByRyg[code]} accounts</span>
              </div>
              <p className="text-xl font-extrabold font-mono mt-2.5 text-slate-900 dark:text-white">
                ৳ {totals.dueByRyg[code].toLocaleString("en-IN")} <span className="text-xs font-normal text-slate-400">due</span>
              </p>
              <p className="text-[11px] text-slate-500 mt-1">{meta.description}</p>
            </button>
          );
        })}
      </div>

      {/* Ledger Table */}
      <Card className="border border-slate-200/90 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-2xs rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50/80 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase tracking-wider font-bold text-slate-500">
              <tr>
                <th className="py-3.5 px-4">Customer &amp; Sales Owner</th>
                <th className="py-3.5 px-4">Stage</th>
                <th className="py-3.5 px-4">R / Y / G Split</th>
                <th className="py-3.5 px-4 text-right">Deal Value</th>
                <th className="py-3.5 px-4 text-right">Collected</th>
                <th className="py-3.5 px-4 text-right">Due Balance</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr><td colSpan={7} className="py-10 text-center text-slate-500">Loading finances...</td></tr>
              ) : (
                pagination.pageItems.map((c) => {
                  const ryg = PAYMENT_RYG_META[c.payment_tier_ryg || "Y"];
                  return (
                    <tr key={String(c._id)} className="hover:bg-blue-50/30 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <CrmAvatar name={c.customer_name} size="sm" tone="blue" />
                          <div>
                            <Link href={`/dashboard/crm/customers/${encodeURIComponent(String(c._id))}`} className="font-bold text-slate-900 dark:text-white hover:text-[#0167D6]">
                              {c.customer_name} {c.company_name ? `(${c.company_name})` : ""}
                            </Link>
                            <div className="text-[11px] text-slate-400">Owner: {c.assigned_salesman_name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-[#0167D6]">{c.funnel_stage}</td>
                      <td className="py-3.5 px-4">
                        <select
                          value={c.payment_tier_ryg || "Y"}
                          onChange={(e) => handleRygChange(c, e.target.value as PaymentLikelihoodRYG)}
                          className={`h-7 rounded-full border px-2.5 text-[11px] font-semibold cursor-pointer ${ryg.badgeClass}`}
                        >
                          <option value="G">G · Definite</option>
                          <option value="Y">Y · Uncertain</option>
                          <option value="R">R · Can&apos;t Pay</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold">৳ {(c.deal_value || 0).toLocaleString("en-IN")}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-emerald-600 font-semibold">৳ {(c.paid_amount || 0).toLocaleString("en-IN")}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-amber-600 font-bold">৳ {(c.due_amount || 0).toLocaleString("en-IN")}</td>
                      <td className="py-3.5 px-4 text-right">
                        <Button size="sm" variant="outline" onClick={() => handleQuickPayment(c)} className="h-7 rounded-lg text-[11px] font-semibold text-emerald-700 border-emerald-200 hover:bg-emerald-50 cursor-pointer">
                          + Collect Pay
                        </Button>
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
          onPageChange={setCurrentPage}
        />
      </Card>
    </div>
  );
}
