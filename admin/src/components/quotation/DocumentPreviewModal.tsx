"use client";

import React from "react";
import { Printer, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/utils/toast";

interface DocumentPreviewModalProps {
  open: boolean;
  title: string;
  icon: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
}

export function DocumentPreviewModal({
  open,
  title,
  icon,
  onClose,
  children,
}: DocumentPreviewModalProps) {
  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs overflow-y-auto cursor-pointer print:static print:p-0 print:m-0 print:bg-white print:overflow-visible print:block"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl bg-zinc-100 dark:bg-zinc-900 rounded-[4px] p-6 max-h-[94vh] overflow-y-auto shadow-2xl my-6 cursor-default print:static print:p-0 print:m-0 print:bg-transparent print:shadow-none print:border-none print:max-w-none print:overflow-visible print:max-h-none print:w-full"
      >
        <div className="flex justify-between items-center pb-4 border-b border-zinc-300 dark:border-zinc-800 mb-6 no-print print:hidden">
          <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            {icon}
            {title}
          </h3>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => {
                toast.info("In Destination, select 'Save as PDF' to save a pristine vector PDF.");
                window.print();
              }}
              className="bg-[#0167D6] text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print / Save PDF
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8 text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="bg-white shadow-md border border-zinc-300 p-2 sm:p-6 overflow-x-auto print:p-0 print:m-0 print:border-none print:shadow-none print:overflow-visible print:w-full flex justify-center">
          {children}
        </div>
      </div>
    </div>
  );
}
