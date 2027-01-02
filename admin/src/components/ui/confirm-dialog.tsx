"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { resolveConfirm, subscribeConfirm, type ConfirmVariant } from "@/lib/utils/confirm";

export function ConfirmDialog() {
  const [pending, setPending] = useState<{
    id: string;
    title: string;
    description: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: ConfirmVariant;
  } | null>(null);

  useEffect(() => {
    return subscribeConfirm(setPending);
  }, []);

  useEffect(() => {
    if (!pending) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") resolveConfirm(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pending]);

  if (!pending) return null;

  const variant = pending.variant || "danger";
  const iconBg =
    variant === "danger"
      ? "bg-red-50 text-red-600 border-red-200 dark:bg-red-950/50 dark:text-red-400 dark:border-red-900"
      : variant === "warning"
      ? "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/50 dark:text-amber-400 dark:border-amber-900"
      : variant === "success"
      ? "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-900"
      : "bg-blue-50 text-[#0167D6] border-blue-200 dark:bg-blue-950/50 dark:text-blue-400 dark:border-blue-900";

  const confirmBtnClass =
    variant === "danger"
      ? "bg-red-600 hover:bg-red-700 !text-white"
      : variant === "warning"
      ? "bg-amber-600 hover:bg-amber-700 !text-white"
      : variant === "success"
      ? "bg-emerald-600 hover:bg-emerald-700 !text-white"
      : "bg-[#0167D6] hover:bg-blue-700 !text-white";

  const Icon =
    variant === "danger"
      ? Trash2
      : variant === "warning"
      ? AlertTriangle
      : variant === "success"
      ? CheckCircle2
      : Info;

  return (
    <div
      className="fixed inset-0 z-[100] bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => resolveConfirm(false)}
    >
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconBg}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                {pending.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {pending.description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => resolveConfirm(false)}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3.5 bg-slate-50/80 dark:bg-slate-950/60 border-t border-slate-100 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => resolveConfirm(false)}
            className="h-9 px-4 text-xs font-semibold cursor-pointer"
          >
            {pending.cancelLabel || "Cancel"}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => resolveConfirm(true)}
            className={`h-9 px-4 text-xs font-semibold cursor-pointer ${confirmBtnClass}`}
          >
            {pending.confirmLabel || "Confirm"}
          </Button>
        </div>
      </div>
    </div>
  );
}
