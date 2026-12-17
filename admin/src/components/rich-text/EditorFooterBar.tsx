"use client";

import React from "react";
import { GripHorizontal, Save, RefreshCw } from "lucide-react";

interface EditorFooterBarProps {
  onResizeStart: (e: React.MouseEvent) => void;
  onSaveText?: () => void;
  isSaveDisabled: boolean;
  isSavingText: boolean;
  saveButtonText?: string;
  saveButtonTitle?: string;
  customHeight: number | null;
  onToggleExpand: () => void;
  fallbackHeight: number;
}

export function EditorFooterBar({
  onResizeStart,
  onSaveText,
  isSaveDisabled,
  isSavingText,
  saveButtonText,
  saveButtonTitle,
  customHeight,
  onToggleExpand,
  fallbackHeight,
}: EditorFooterBarProps) {
  return (
    <div
      onMouseDown={onResizeStart}
      className="flex items-center justify-between px-3 py-1.5 bg-slate-50 dark:bg-[#141518] border-t border-slate-200 dark:border-gray-800 text-[11px] text-slate-500 dark:text-gray-400 select-none cursor-row-resize hover:bg-slate-100 dark:hover:bg-gray-800/60 transition rounded-b-[4px] group"
      title="Drag up or down to adjust editor height"
    >
      <div className="flex items-center gap-1.5 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-gray-200 transition">
        <GripHorizontal size={14} className="text-slate-400 group-hover:text-[#0167D6] transition" />
        <span className="text-[10px] font-medium hidden sm:inline">Drag to adjust editor size</span>
      </div>

      <div className="flex items-center gap-2">
        {onSaveText && (
          <button
            type="button"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={onSaveText}
            disabled={isSaveDisabled || isSavingText}
            title={
              isSaveDisabled
                ? "No changes to save"
                : saveButtonTitle || "Save terms & conditions"
            }
            className={`text-[10px] font-semibold transition px-2.5 py-0.5 rounded shadow-2xs flex items-center gap-1 ${
              isSaveDisabled || isSavingText
                ? "text-slate-400 dark:text-gray-500 bg-slate-100 dark:bg-gray-800/40 border border-slate-200 dark:border-gray-800 cursor-not-allowed opacity-60"
                : "text-emerald-700 dark:text-emerald-300 hover:text-emerald-800 dark:hover:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 cursor-pointer"
            }`}
          >
            {isSavingText ? (
              <>
                <RefreshCw size={10} className="animate-spin text-slate-400" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save
                  size={10}
                  className={
                    isSaveDisabled
                      ? "text-slate-400 dark:text-gray-500"
                      : "text-emerald-600 dark:text-emerald-400"
                  }
                />
                <span>{saveButtonText || "Save Text"}</span>
              </>
            )}
          </button>
        )}
        <button
          type="button"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={onToggleExpand}
          className="text-[10px] font-semibold text-slate-600 dark:text-gray-400 hover:text-[#0167D6] dark:hover:text-blue-400 transition px-2 py-0.5 rounded bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 shadow-2xs"
        >
          {customHeight && customHeight > 560 ? "Compact View" : "Expand View"}
        </button>
        <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-gray-700" />
        <span className="text-[10px] font-mono text-slate-500 dark:text-gray-400">
          {customHeight || fallbackHeight}px
        </span>
      </div>
    </div>
  );
}
