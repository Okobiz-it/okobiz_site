"use client";

import React from "react";
import { ArrowLeft, Eye, RefreshCw, Save } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DocumentFormHeaderProps {
  icon: React.ReactNode;
  title: string;
  subtitle: React.ReactNode;
  onBack: () => void;
  onPreview: () => void;
  onSubmit: (e?: any) => void;
  isSubmitting: boolean;
  isUnchanged: boolean;
  unchangedTooltip?: string;
  submitLabel: string;
}

export function DocumentFormHeader({
  icon,
  title,
  subtitle,
  onBack,
  onPreview,
  onSubmit,
  isSubmitting,
  isUnchanged,
  unchangedTooltip,
  submitLabel,
}: DocumentFormHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-[#131417] p-4 rounded-xl border border-slate-200 dark:border-gray-800 shadow-xs">
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Back
        </Button>
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            {icon}
            {title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 w-full sm:w-auto">
        <Button
          type="button"
          variant="outline"
          onClick={onPreview}
          className="flex-1 sm:flex-none border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-800"
        >
          <Eye className="w-4 h-4 mr-2 text-[#0167D6]" />
          Live Preview
        </Button>
        <Button
          type="button"
          onClick={onSubmit}
          disabled={isSubmitting || isUnchanged}
          title={isUnchanged ? unchangedTooltip : undefined}
          className="flex-1 sm:flex-none bg-[#0167D6] hover:bg-blue-700 text-white font-medium shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              {submitLabel}
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

interface DocumentFormBottomBarProps {
  onCancel: () => void;
  onPreview: () => void;
  isSubmitting: boolean;
  isUnchanged: boolean;
  unchangedTooltip?: string;
  submitLabel: string;
}

export function DocumentFormBottomBar({
  onCancel,
  onPreview,
  isSubmitting,
  isUnchanged,
  unchangedTooltip,
  submitLabel,
}: DocumentFormBottomBarProps) {
  return (
    <div className="flex items-center justify-end gap-3 pt-4">
      <Button
        type="button"
        variant="outline"
        onClick={onCancel}
        className="border-slate-300 dark:border-gray-700"
      >
        Cancel
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={onPreview}
        className="border-slate-300 dark:border-gray-700 text-[#0167D6]"
      >
        <Eye className="w-4 h-4 mr-2" />
        Live Preview
      </Button>
      <Button
        type="submit"
        disabled={isSubmitting || isUnchanged}
        title={isUnchanged ? unchangedTooltip : undefined}
        className="bg-[#0167D6] hover:bg-blue-700 text-white font-medium shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          <>
            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Save className="w-4 h-4 mr-2" />
            {submitLabel}
          </>
        )}
      </Button>
    </div>
  );
}
