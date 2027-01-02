"use client";

import React, { useEffect, useState } from "react";
import { subscribeToasts, toast } from "@/lib/utils/toast";
import { CheckCircle2, AlertCircle, AlertTriangle, Info, Loader2, X } from "lucide-react";

export function Toaster() {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    return subscribeToasts(setItems);
  }, []);

  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none no-print">
      {items.map((item) => (
        <div
          key={item.id}
          className={`pointer-events-auto flex items-start gap-2.5 p-3.5 rounded-lg border-l-4 border shadow-xl text-xs font-medium transition-all duration-200 animate-in slide-in-from-bottom-2 ${
            item.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/90 text-emerald-950 dark:text-emerald-100 border-emerald-300 border-l-emerald-600 dark:border-emerald-800"
              : item.type === "error"
              ? "bg-red-50 dark:bg-red-950/90 text-red-950 dark:text-red-100 border-red-300 border-l-red-600 dark:border-red-800"
              : item.type === "warning"
              ? "bg-amber-50 dark:bg-amber-950/90 text-amber-950 dark:text-amber-100 border-amber-300 border-l-amber-500 dark:border-amber-800"
              : item.type === "loading"
              ? "bg-blue-50 dark:bg-blue-950/90 text-blue-950 dark:text-blue-100 border-blue-300 border-l-[#0167D6] dark:border-blue-800"
              : "bg-sky-50 dark:bg-sky-950/90 text-sky-950 dark:text-sky-100 border-sky-300 border-l-sky-600 dark:border-sky-800"
          }`}
        >
          <div className="shrink-0 mt-0.5">
            {item.type === "success" && <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400" />}
            {item.type === "error" && <AlertCircle size={16} className="text-red-600 dark:text-red-400" />}
            {item.type === "warning" && <AlertTriangle size={16} className="text-amber-600 dark:text-amber-400" />}
            {item.type === "loading" && <Loader2 size={16} className="text-[#0167D6] animate-spin" />}
            {item.type === "info" && <Info size={16} className="text-sky-600 dark:text-sky-400" />}
          </div>
          <div className="flex-1 leading-relaxed">{item.message}</div>
          <button
            onClick={() => toast.dismiss(item.id)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-white shrink-0 p-0.5 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

