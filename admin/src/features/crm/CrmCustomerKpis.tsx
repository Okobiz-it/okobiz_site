"use client";

import React from "react";
import { Users, CheckCircle2, TrendingUp, Coins } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface CrmCustomerKpisProps {
  stats: {
    total: number;
    c3Count: number;
    greenCount: number;
    dealTotal: number;
    dueTotal: number;
  };
}

export default function CrmCustomerKpis({ stats }: CrmCustomerKpisProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
        <CardContent className="p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Profiles</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{stats.total}</h3>
            <p className="text-[11px] text-emerald-600 font-medium mt-0.5">{stats.c3Count} C3 Finished &amp; Paid</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-[#0167D6] flex items-center justify-center"><Users className="w-5 h-5" /></div>
        </CardContent>
      </Card>
      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
        <CardContent className="p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Definite Payers (G)</p>
            <h3 className="text-2xl font-bold text-emerald-600 mt-1">{stats.greenCount}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Scheduled this month</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center"><CheckCircle2 className="w-5 h-5" /></div>
        </CardContent>
      </Card>
      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
        <CardContent className="p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Deal Value</p>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1 font-mono">৳ {stats.dealTotal.toLocaleString("en-IN")}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Across profiles</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 flex items-center justify-center"><TrendingUp className="w-5 h-5" /></div>
        </CardContent>
      </Card>
      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
        <CardContent className="p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Due Receivable</p>
            <h3 className="text-xl font-bold text-amber-600 mt-1 font-mono">৳ {stats.dueTotal.toLocaleString("en-IN")}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Pending collection</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 flex items-center justify-center"><Coins className="w-5 h-5" /></div>
        </CardContent>
      </Card>
    </div>
  );
}
