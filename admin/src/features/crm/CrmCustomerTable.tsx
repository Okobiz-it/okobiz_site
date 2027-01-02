"use client";

import React from "react";
import Link from "next/link";
import { Building2, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CrmAvatar, CrmPagination, STAGE_ACCENTS } from "@/components/crm/crm-ui";
import { FUNNEL_STAGES, PAYMENT_RYG_META, type CrmCustomer, type CrmSalesman, type PaymentLikelihoodRYG } from "@/types/crm";

interface CrmCustomerTableProps {
  loading: boolean;
  filteredCount: number;
  pagination: {
    pageItems: CrmCustomer[];
    currentPage: number;
    totalPages: number;
    totalItems: number;
    startIndex: number;
    endIndex: number;
  };
  salesmen: CrmSalesman[];
  handleRygChange: (customer: CrmCustomer, ryg: PaymentLikelihoodRYG) => void;
  handleAssignSalesman: (customer: CrmCustomer, salesmanId: string) => void;
  handleDelete: (id: string) => void;
  setCurrentPage: (p: number) => void;
}

export function CrmCustomerTable({
  loading,
  filteredCount,
  pagination,
  salesmen,
  handleRygChange,
  handleAssignSalesman,
  handleDelete,
  setCurrentPage,
}: CrmCustomerTableProps) {
  return (
      <Card className="border border-slate-200/90 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-2xs rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50/80 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase font-bold text-[10px] tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Customer &amp; Contact</th>
                <th className="py-3.5 px-4">Industry &amp; Requirements</th>
                <th className="py-3.5 px-4">Lead Stage</th>
                <th className="py-3.5 px-4">Monthly R/Y/G</th>
                <th className="py-3.5 px-4">Original Owner</th>
                <th className="py-3.5 px-4 text-right">Financial Progress</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {loading ? (
                <tr><td colSpan={7} className="py-12 text-center text-slate-500">Loading customer profiles...</td></tr>
              ) : filteredCount === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-slate-500">No customers matched your criteria.</td></tr>
              ) : (
                pagination.pageItems.map((c) => {
                  const id = String(c._id || c.customer_code);
                  const stageMeta = FUNNEL_STAGES.find((s) => s.code === c.funnel_stage) || FUNNEL_STAGES[0];
                  const accent = STAGE_ACCENTS[c.funnel_stage || "Suspect"];
                  const rygMeta = PAYMENT_RYG_META[c.payment_tier_ryg || "Y"];
                  const pctPaid = c.deal_value > 0 ? Math.min(100, Math.round((c.paid_amount / c.deal_value) * 100)) : 0;

                  return (
                    <tr key={id} className="hover:bg-blue-50/30 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <CrmAvatar name={c.customer_name} size="md" tone="blue" />
                          <div className="min-w-0">
                            <Link href={`/dashboard/crm/customers/${encodeURIComponent(id)}`} className="font-bold text-slate-900 dark:text-white hover:text-[#0167D6] block truncate">
                              {c.customer_name}
                            </Link>
                            <div className="text-[11px] text-slate-500 flex items-center gap-1.5 truncate">
                              <span className="font-mono text-[#0167D6] font-semibold">{c.customer_code}</span>
                              <span>·</span>
                              <span>{c.phone}</span>
                              {c.city && <><span>·</span><span>{c.city}</span></>}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate max-w-[165px]">{c.industry}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate max-w-[190px] mt-0.5">{c.software_interest || "—"}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${accent.pill}`}>
                          {stageMeta.shortTitle}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={c.payment_tier_ryg || "Y"}
                          onChange={(e) => handleRygChange(c, e.target.value as PaymentLikelihoodRYG)}
                          className={`h-7 rounded-full border px-2.5 text-[11px] font-semibold cursor-pointer outline-hidden ${rygMeta.badgeClass}`}
                        >
                          <option value="G">G · Definite</option>
                          <option value="Y">Y · Uncertain</option>
                          <option value="R">R · Can&apos;t Pay</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={c.assigned_salesman_id || ""}
                          onChange={(e) => handleAssignSalesman(c, e.target.value)}
                          className="h-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 px-2.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 max-w-[160px] cursor-pointer"
                        >
                          <option value="">{c.assigned_salesman_name || "Unassigned"}</option>
                          {salesmen.map((sm) => (
                            <option key={String(sm._id)} value={String(sm._id)}>{sm.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono min-w-[140px]">
                        <div className="font-bold text-slate-900 dark:text-white">৳ {(c.deal_value || 0).toLocaleString("en-IN")}</div>
                        <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden my-1">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pctPaid}%` }} />
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {c.due_amount > 0 ? <span className="text-amber-600 font-semibold">Due: ৳ {c.due_amount.toLocaleString("en-IN")}</span> : <span className="text-emerald-600 font-semibold">Cleared</span>}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/dashboard/crm/customers/${encodeURIComponent(id)}`} title="Edit Customer & Add Opportunity">
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-slate-500 hover:text-[#0167D6] hover:bg-blue-50 cursor-pointer">
                              <Edit className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer" onClick={() => handleDelete(id)}>
                            <Trash2 className="w-4 h-4" />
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
          onPageChange={setCurrentPage}
        />
      </Card>
  );
}
