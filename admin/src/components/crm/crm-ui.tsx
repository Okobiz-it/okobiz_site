"use client";

import React from "react";
import { FunnelStageCode, PaymentLikelihoodRYG } from "@/types/crm";

export function getInitials(name: string): string {
  const parts = String(name || "?")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function CrmAvatar({
  name,
  size = "md",
  tone = "blue",
}: {
  name: string;
  size?: "sm" | "md" | "lg";
  tone?: "blue" | "emerald" | "indigo" | "amber" | "slate";
}) {
  const sizes = {
    sm: "w-7 h-7 text-[10px]",
    md: "w-9 h-9 text-xs",
    lg: "w-12 h-12 text-sm",
  };
  const tones = {
    blue: "bg-blue-50 text-[#0167D6] border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
    indigo: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800",
    amber: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
    slate: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  };
  return (
    <div
      className={`${sizes[size]} ${tones[tone]} rounded-full border font-bold flex items-center justify-center shrink-0 select-none`}
    >
      {getInitials(name)}
    </div>
  );
}

export function CrmPageHeader({
  icon: Icon,
  title,
  subtitle,
  actions,
}: {
  icon: any;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl px-5 py-4 shadow-2xs">
      <div className="flex items-start sm:items-center gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900 text-[#0167D6] flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            {title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
        </div>
      </div>
      {actions && <div className="flex items-center gap-2.5 flex-wrap">{actions}</div>}
    </div>
  );
}

export function RygPill({
  code = "Y",
  compact = false,
}: {
  code?: PaymentLikelihoodRYG;
  compact?: boolean;
}) {
  const styles: Record<
    PaymentLikelihoodRYG,
    { bg: string; dot: string; label: string; short: string }
  > = {
    G: {
      bg: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",
      dot: "bg-emerald-500",
      label: "G · Definite",
      short: "G",
    },
    Y: {
      bg: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
      dot: "bg-amber-500",
      label: "Y · Uncertain",
      short: "Y",
    },
    R: {
      bg: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800",
      dot: "bg-rose-500",
      label: "R · Can't Pay",
      short: "R",
    },
  };
  const s = styles[code] || styles.Y;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] font-semibold ${s.bg}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {compact ? s.short : s.label}
    </span>
  );
}

export const STAGE_ACCENTS: Record<
  FunnelStageCode,
  { borderTop: string; pill: string; bar: string }
> = {
  Suspect: {
    borderTop: "border-t-slate-400",
    pill: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    bar: "bg-slate-400",
  },
  Prospect: {
    borderTop: "border-t-sky-400",
    pill: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800",
    bar: "bg-sky-400",
  },
  C0: {
    borderTop: "border-t-cyan-500",
    pill: "bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/50 dark:text-cyan-300 dark:border-cyan-800",
    bar: "bg-cyan-500",
  },
  C1: {
    borderTop: "border-t-blue-500",
    pill: "bg-blue-50 text-[#0167D6] border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800",
    bar: "bg-[#0167D6]",
  },
  C2: {
    borderTop: "border-t-indigo-500",
    pill: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800",
    bar: "bg-indigo-500",
  },
  C3: {
    borderTop: "border-t-emerald-500",
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",
    bar: "bg-emerald-500",
  },
  Lost: {
    borderTop: "border-t-orange-500",
    pill: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800",
    bar: "bg-orange-500",
  },
  Fraud: {
    borderTop: "border-t-red-600",
    pill: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800",
    bar: "bg-red-600",
  },
  UM: {
    borderTop: "border-t-rose-500",
    pill: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800",
    bar: "bg-rose-500",
  },
};

export const CRM_ITEMS_PER_PAGE = 20;

export function paginateList<T>(items: T[], currentPage: number, pageSize: number = CRM_ITEMS_PER_PAGE) {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  return {
    pageItems: items.slice(startIndex, endIndex),
    currentPage: safePage,
    totalPages,
    totalItems,
    startIndex: totalItems === 0 ? 0 : startIndex + 1,
    endIndex,
  };
}

export function CrmPagination({
  currentPage,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  itemLabel = "customers",
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  itemLabel?: string;
  onPageChange: (page: number) => void;
}) {
  if (totalItems === 0) return null;
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs text-slate-600 dark:text-slate-400">
      <div>
        Showing <strong className="text-slate-900 dark:text-white">{startIndex}</strong> to{" "}
        <strong className="text-slate-900 dark:text-white">{endIndex}</strong> of{" "}
        <strong className="text-slate-900 dark:text-white">{totalItems}</strong> {itemLabel}
      </div>
      {totalPages > 1 && (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
            className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          <span className="px-2 text-xs font-mono">
            Page {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
