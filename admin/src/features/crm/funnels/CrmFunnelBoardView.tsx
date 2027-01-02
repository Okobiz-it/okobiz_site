"use client";

import React from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { CrmCustomer, FUNNEL_STAGES, FunnelStageCode } from "@/types/crm";

interface CrmFunnelBoardViewProps {
  boardStages: FunnelStageCode[];
  visibleEntries: CrmCustomer[];
  getStageBadgeClass: (stage: FunnelStageCode) => string;
  onStageChange: (customer: CrmCustomer, newStage: FunnelStageCode) => void;
}

export default function CrmFunnelBoardView({
  boardStages,
  visibleEntries,
  getStageBadgeClass,
  onStageChange,
}: CrmFunnelBoardViewProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-3">
      {boardStages.map((stageCode) => {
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
                        onStageChange(c, e.target.value as FunnelStageCode)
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
  );
}
