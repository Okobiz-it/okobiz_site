"use client";

import React from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { PendingRenewal } from "./types";

interface RenewalsTableProps {
  renewals: PendingRenewal[];
  submittingAction: boolean;
  onApproveRenewal: (ren: PendingRenewal) => void;
  onRejectRenewal: (ren: PendingRenewal) => void;
}

export default function RenewalsTable({
  renewals,
  submittingAction,
  onApproveRenewal,
  onRejectRenewal,
}: RenewalsTableProps) {
  return (
    <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50/90 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-600">
            <tr>
              <th className="py-3 px-4">Pharmacy</th>
              <th className="py-3 px-3">Plan &amp; Amount</th>
              <th className="py-3 px-3">Payment / TrxID</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {renewals.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-slate-500">
                  No pending subscription renewals or upgrades.
                </td>
              </tr>
            ) : (
              renewals.map((ren) => (
                <tr key={ren.id} className="hover:bg-slate-50/70 transition">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900 dark:text-white">
                      {ren.tenant?.name || ren.tenantId || "Pharmacy"}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {ren.tenant?.email || ""} {ren.tenant?.phone ? `· ${ren.tenant.phone}` : ""}
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {ren.plan?.name || ren.type || "Renewal"}
                    </div>
                    <div className="font-mono font-bold text-[#0167D6]">
                      ৳{Number(ren.amount || 0).toLocaleString("en-IN")}
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="font-semibold">{ren.paymentMethod || "Manual"}</div>
                    <div className="font-mono text-[11px] text-slate-600">
                      TrxID: {ren.tranId || "—"}
                    </div>
                    {ren.screenshotUrl && (
                      <a
                        href={ren.screenshotUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#0167D6] font-semibold underline text-[11px]"
                      >
                        View Slip
                      </a>
                    )}
                  </td>
                  <td className="py-3.5 px-3">
                    <Badge className="bg-amber-50 text-amber-700 border-amber-200 text-[10px] font-bold">
                      {ren.status || "PENDING"}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        disabled={submittingAction}
                        onClick={() => onApproveRenewal(ren)}
                        className="h-7 px-2.5 text-[11px] bg-emerald-600 hover:bg-emerald-700 !text-white cursor-pointer"
                      >
                        <Check className="w-3 h-3 mr-1" /> Approve
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={submittingAction}
                        onClick={() => onRejectRenewal(ren)}
                        className="h-7 px-2.5 text-[11px] border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <X className="w-3 h-3 mr-1" /> Reject
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
