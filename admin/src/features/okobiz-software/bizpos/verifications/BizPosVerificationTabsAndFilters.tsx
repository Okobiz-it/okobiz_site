"use client";

import React from "react";
import { Search, Calendar, PlayCircle, CreditCard, Receipt, Building2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import type { DatePreset, TabKey } from "./types";

interface BizPosVerificationTabsAndFiltersProps {
  activeTab: TabKey;
  tabCounts: { demo: number; paid: number; manual: number; all: number };
  onTabClick: (tab: TabKey) => void;
  search: string;
  onSearchChange: (val: string) => void;
  statusFilter: string;
  onStatusFilterChange: (val: string) => void;
  datePreset: DatePreset;
  onDatePresetChange: (preset: DatePreset) => void;
  customStart: string;
  onCustomStartChange: (val: string) => void;
  customEnd: string;
  onCustomEndChange: (val: string) => void;
}

const DATE_PRESETS: { key: DatePreset; label: string }[] = [
  { key: "ALL", label: "All Time" },
  { key: "TODAY", label: "Today" },
  { key: "YESTERDAY", label: "Yesterday" },
  { key: "THIS_MONTH", label: "This Month" },
  { key: "THIS_YEAR", label: "This Year" },
  { key: "CUSTOM", label: "Custom" },
];

export default function BizPosVerificationTabsAndFilters({
  activeTab,
  tabCounts,
  onTabClick,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  datePreset,
  onDatePresetChange,
  customStart,
  onCustomStartChange,
  customEnd,
  onCustomEndChange,
}: BizPosVerificationTabsAndFiltersProps) {
  return (
    <>
      <div className="flex items-center gap-5 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        <button
          type="button"
          onClick={() => onTabClick("demo")}
          className={`pb-2.5 px-1 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap border-b-2 transition cursor-pointer ${
            activeTab === "demo"
              ? "border-[#0167D6] text-[#0167D6]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <PlayCircle className="w-3.5 h-3.5" /> Free Demo Requests
          <span className="ml-1 px-1.5 py-0.5 rounded-full bg-blue-100 text-[#0167D6] text-[10px] font-bold">
            {tabCounts.demo}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onTabClick("paid")}
          className={`pb-2.5 px-1 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap border-b-2 transition cursor-pointer ${
            activeTab === "paid"
              ? "border-[#0167D6] text-[#0167D6]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" /> Paid Plan Subscriptions
          <span className="ml-1 px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
            {tabCounts.paid}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onTabClick("manual")}
          className={`pb-2.5 px-1 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap border-b-2 transition cursor-pointer ${
            activeTab === "manual"
              ? "border-[#0167D6] text-[#0167D6]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <Receipt className="w-3.5 h-3.5" /> Manual Payment Verifications
          <span className="ml-1 px-1.5 py-0.5 rounded-full bg-pink-100 text-pink-700 text-[10px] font-bold">
            {tabCounts.manual}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onTabClick("all")}
          className={`pb-2.5 px-1 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap border-b-2 transition cursor-pointer ${
            activeTab === "all"
              ? "border-[#0167D6] text-[#0167D6]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <Building2 className="w-3.5 h-3.5" /> All Registrations
          <span className="ml-1 px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
            {tabCounts.all}
          </span>
        </button>
      </div>

      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs p-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <div className="relative flex-1 min-w-[240px] max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <Input
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search by business name, owner, NID, or email..."
                className="pl-9 h-9 text-xs bg-white dark:bg-slate-950"
              />
            </div>
            {activeTab !== "all" && (
              <select
                value={statusFilter}
                onChange={(e) => onStatusFilterChange(e.target.value)}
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
            {DATE_PRESETS.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => onDatePresetChange(d.key)}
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
                  onChange={(e) => onCustomStartChange(e.target.value)}
                  className="h-7 text-[11px] w-32"
                />
                <span className="text-slate-400">–</span>
                <Input
                  type="date"
                  value={customEnd}
                  onChange={(e) => onCustomEndChange(e.target.value)}
                  className="h-7 text-[11px] w-32"
                />
              </div>
            )}
          </div>
        </div>
      </Card>
    </>
  );
}
