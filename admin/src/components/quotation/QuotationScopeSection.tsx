"use client";

import React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { numberToWords } from "@/lib/quotation/number-to-words";
import type { SoftwareRow } from "./quotation-defaults";
import { SyncedSoftwareRow } from "./SyncedSoftwareRow";

interface QuotationScopeSectionProps {
  softwareRows: SoftwareRow[];
  handleAddSoftwareRow: () => void;
  handleUpdateSoftwareRow: (index: number, field: keyof SoftwareRow, value: any) => void;
  handleRemoveSoftwareRow: (index: number) => void;
  grandTotal: number;
  setGrandTotal: (val: number) => void;
  inWords: string;
  setInWords: (val: string) => void;
  isWordsManuallyEdited: boolean;
  setIsWordsManuallyEdited: (val: boolean) => void;
}

export function QuotationScopeSection({
  softwareRows,
  handleAddSoftwareRow,
  handleUpdateSoftwareRow,
  handleRemoveSoftwareRow,
  grandTotal,
  setGrandTotal,
  inWords,
  setInWords,
  isWordsManuallyEdited,
  setIsWordsManuallyEdited,
}: QuotationScopeSectionProps) {
  return (
    <Card className="border border-slate-200 dark:border-gray-800 bg-white dark:bg-[#131417]">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <span className="w-6 h-6 rounded-[4px] bg-blue-50 text-[#0167D6] dark:bg-blue-900/30 flex items-center justify-center text-xs">
              2
            </span>
            Software Scope of Work &amp; Modules
          </CardTitle>
          <CardDescription>
            Tabular breakdown of software features and scope of deliverables
          </CardDescription>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAddSoftwareRow}
          className="flex items-center gap-1.5 text-xs"
        >
          <Plus className="w-3.5 h-3.5" /> Add Scope Row
        </Button>
      </CardHeader>
      <CardContent className="space-y-3 pt-4">
        <div className="overflow-x-auto border border-slate-200 dark:border-gray-800 rounded-[4px]">
          <table className="w-full text-xs border-collapse">
            <thead className="bg-slate-50 dark:bg-[#181A1F] border-b border-slate-200 dark:border-gray-800 text-slate-700 dark:text-gray-300 uppercase font-bold">
              <tr>
                <th className="py-2.5 px-3 w-16 text-center border-r border-slate-200 dark:border-gray-800">SL</th>
                <th className="py-2.5 px-3 w-1/3 text-left border-r border-slate-200 dark:border-gray-800">Scope of Work</th>
                <th className="py-2.5 px-3 text-left border-r border-slate-200 dark:border-gray-800">Particulars &amp; Features</th>
                <th className="py-2.5 px-3 w-12 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-gray-800">
              {softwareRows.map((row, index) => (
                <SyncedSoftwareRow
                  key={index}
                  row={row}
                  index={index}
                  onUpdate={handleUpdateSoftwareRow}
                  onRemove={handleRemoveSoftwareRow}
                />
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-200 dark:border-gray-800 bg-slate-50/70 dark:bg-gray-800/40 p-4 rounded-[4px] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-gray-200">
                Quotation Pricing &amp; Grand Total
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-gray-400">
                Set the software quotation amount. Displays in the right AMOUNT column and bottom Grand Total row.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-gray-400 font-medium">Grand Total:</span>
              <span className="text-sm font-extrabold text-[#0167D6] bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded border border-blue-200 dark:border-blue-800">
                ৳ {Number(grandTotal || 0).toLocaleString("en-IN")}/-
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-gray-300">
                Total Quotation Amount (৳) *
              </label>
              <Input
                type="number"
                min="0"
                step="any"
                value={grandTotal || ""}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  setGrandTotal(val);
                  if (!isWordsManuallyEdited) {
                    setInWords(val > 0 ? numberToWords(val).replace(" Taka Only", " Taka Only.") : "");
                  }
                }}
                placeholder="e.g. 30000"
                className="h-9 font-bold text-sm bg-white dark:bg-gray-900"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-gray-300">
                Amount in Words
              </label>
              <Input
                value={inWords}
                onChange={(e) => {
                  setInWords(e.target.value);
                  setIsWordsManuallyEdited(true);
                }}
                placeholder="e.g. Thirty Thousand Taka Only."
                className="h-9 text-xs font-semibold bg-white dark:bg-gray-900"
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
