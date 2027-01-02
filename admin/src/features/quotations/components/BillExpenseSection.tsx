"use client";

import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import type { BillRow } from "./bill-print-sheet";

interface BillExpenseSectionProps {
  billRows: BillRow[];
  handleAddRow: () => void;
  handleUpdateRow: (index: number, field: keyof BillRow, value: any) => void;
  handleRemoveRow: (index: number) => void;
  hasAdvancePayment: boolean;
  setHasAdvancePayment: (v: boolean) => void;
  advanceAmount: number;
  setAdvanceAmount: (v: number) => void;
  advanceLabel: string;
  setAdvanceLabel: (v: string) => void;
  subTotal: number;
  grandTotal: number;
  inWords: string;
  setInWords: (v: string) => void;
  setIsWordsManuallyEdited: (v: boolean) => void;
}

export function BillExpenseSection({
  billRows,
  handleAddRow,
  handleUpdateRow,
  handleRemoveRow,
  hasAdvancePayment,
  setHasAdvancePayment,
  advanceAmount,
  setAdvanceAmount,
  advanceLabel,
  setAdvanceLabel,
  subTotal,
  grandTotal,
  inWords,
  setInWords,
  setIsWordsManuallyEdited,
}: BillExpenseSectionProps) {
  return (
    <Card className="border-slate-200 dark:border-gray-800 shadow-xs">
      <CardHeader className="pb-3 border-b border-slate-100 dark:border-gray-800/80">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-50 dark:bg-blue-900/40 text-xs font-bold text-[#0167D6]">
              2
            </span>
            <div>
              <CardTitle className="text-base font-semibold text-slate-900 dark:text-white">
                Software Expense Head &amp; Amount
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-gray-400">
                Expense heads and payable amounts itemized in official 2-column table format
              </CardDescription>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddRow}
            className="text-xs text-[#0167D6] hover:bg-blue-50 border-blue-200"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            Add Expense Head
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-5 space-y-4">
        <div className="border border-slate-200 dark:border-gray-800 rounded-lg overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#B4C6E7] text-zinc-900 font-bold border-b border-slate-300">
              <tr>
                <th className="py-2.5 px-3 text-center w-12 text-xs uppercase tracking-wider">#</th>
                <th className="py-2.5 px-4 text-xs uppercase tracking-wider">Expense Head *</th>
                <th className="py-2.5 px-4 text-center w-48 text-xs uppercase tracking-wider">
                  Amount (BDT) *
                </th>
                <th className="py-2.5 px-3 text-center w-14 text-xs uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-gray-800 bg-white dark:bg-[#111216]">
              {billRows.map((row, index) => (
                <tr key={index} className="hover:bg-slate-50/50 dark:hover:bg-gray-850 align-top">
                  <td className="py-2.5 px-3 text-center text-xs font-semibold text-slate-400 align-top pt-3">
                    {index + 1}
                  </td>
                  <td className="py-2 px-4 align-top">
                    <Textarea
                      value={row.expense_head}
                      onChange={(e) => handleUpdateRow(index, "expense_head", e.target.value)}
                      placeholder="e.g. Website Design & Development or Cloud Hosting Renewal"
                      className="min-h-[38px] text-xs sm:text-sm py-2 px-3 resize-y font-medium leading-snug rounded-[4px]"
                      rows={1}
                      required
                    />
                  </td>
                  <td className="py-2 px-4 align-top">
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                        Tk.
                      </span>
                      <Input
                        type="number"
                        min="0"
                        step="any"
                        value={row.amount}
                        onChange={(e) =>
                          handleUpdateRow(index, "amount", parseFloat(e.target.value) || 0)
                        }
                        className="pl-9 text-right font-semibold text-sm h-9"
                        required
                      />
                    </div>
                  </td>
                  <td className="py-2 px-3 text-center align-top pt-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveRow(index)}
                      className="h-8 w-8 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50"
                      title="Delete row"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 rounded-lg border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900/40 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Checkbox
                id="has-advance-payment"
                checked={hasAdvancePayment}
                onCheckedChange={(checked) => {
                  const isChecked = Boolean(checked);
                  setHasAdvancePayment(isChecked);
                  if (!isChecked) {
                    setAdvanceAmount(0);
                  }
                }}
              />
              <label
                htmlFor="has-advance-payment"
                className="text-xs sm:text-sm font-bold text-slate-800 dark:text-gray-200 cursor-pointer select-none"
              >
                Client Has Already Paid Some Amount (Advance / Partial Payment)
              </label>
            </div>
            {hasAdvancePayment && (
              <Badge
                variant="outline"
                className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-300 text-[11px] font-semibold"
              >
                Advance Active
              </Badge>
            )}
          </div>

          {hasAdvancePayment && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-gray-800 animate-in fade-in-50 duration-150">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-gray-300 block mb-1">
                  Already Paid / Advance Amount (BDT) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-600">
                    Tk.
                  </span>
                  <Input
                    type="number"
                    min="0"
                    step="any"
                    value={advanceAmount || ""}
                    onChange={(e) => setAdvanceAmount(parseFloat(e.target.value) || 0)}
                    placeholder="e.g. 2500"
                    className="pl-9 font-bold text-sm text-emerald-700 dark:text-emerald-400 bg-emerald-50/30 dark:bg-emerald-950/10 border-emerald-300 dark:border-emerald-800"
                    required={hasAdvancePayment}
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  This amount is subtracted from total expenses and displayed in green on the bill.
                </p>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-gray-300 block mb-1">
                  Expense Head / Payment Title
                </label>
                <Input
                  value={advanceLabel}
                  onChange={(e) => setAdvanceLabel(e.target.value)}
                  placeholder="e.g. Already Paid / Advance or Advance Received"
                  className="text-xs font-medium"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  Label shown in the bill table expense head column.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="bg-slate-50 dark:bg-gray-900/50 p-4 rounded-lg border border-slate-200 dark:border-gray-800 space-y-3">
          {hasAdvancePayment && advanceAmount > 0 ? (
            <>
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-gray-400 pb-1.5 border-b border-slate-200/70 dark:border-gray-800">
                <span>Total Expense Amount (Subtotal):</span>
                <span className="font-semibold text-slate-800 dark:text-gray-200 font-mono">
                  Tk. {subTotal.toLocaleString("en-IN")}/-
                </span>
              </div>

              <div className="flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400 pb-1.5 border-b border-slate-200/70 dark:border-gray-800">
                <span>(-) {advanceLabel || "Already Paid / Advance"}:</span>
                <span className="font-mono">- Tk. {advanceAmount.toLocaleString("en-IN")}/-</span>
              </div>

              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-gray-800">
                <span className="text-sm font-bold text-slate-800 dark:text-gray-200">
                  Total Due Bill Amount (Net Payable):
                </span>
                <span className="text-lg font-extrabold text-[#0167D6] font-mono">
                  Tk. {grandTotal.toLocaleString("en-IN")}/-
                </span>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-gray-800">
              <span className="text-sm font-bold text-slate-800 dark:text-gray-200">
                Total Bill Amount:
              </span>
              <span className="text-lg font-extrabold text-[#0167D6] font-mono">
                Tk. {grandTotal.toLocaleString("en-IN")}/-
              </span>
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-gray-300 block mb-1">
              Amount in Words:
            </label>
            {hasAdvancePayment && advanceAmount > 0 && grandTotal <= 0 ? (
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-2.5 rounded-md flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span>
                  Bill is fully paid (Total Due Amount is Tk. 0/-). &quot;In Words&quot; will not appear on the bill.
                </span>
              </div>
            ) : (
              <Input
                value={inWords}
                onChange={(e) => {
                  setInWords(e.target.value);
                  setIsWordsManuallyEdited(true);
                }}
                placeholder="e.g. Five Thousand Taka Only."
                className="font-semibold text-sm text-slate-800 dark:text-gray-200"
              />
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
