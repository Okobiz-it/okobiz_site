"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { QuotationRichEditor } from "./quotation-rich-editor";

interface QuotationTermsSignatorySectionProps {
  termsContent: string;
  setTermsContent: (val: string) => void;
  handleSaveTerms: () => void;
  isSavingDefaultTerms: boolean;
  isTermsDirty: boolean;
  isEdit: boolean;
  signatoryName: string;
  setSignatoryName: (val: string) => void;
  signatoryTitle: string;
  setSignatoryTitle: (val: string) => void;
  signatoryPhone: string;
  setSignatoryPhone: (val: string) => void;
}

export function QuotationTermsSignatorySection({
  termsContent,
  setTermsContent,
  handleSaveTerms,
  isSavingDefaultTerms,
  isTermsDirty,
  isEdit,
  signatoryName,
  setSignatoryName,
  signatoryTitle,
  setSignatoryTitle,
  signatoryPhone,
  setSignatoryPhone,
}: QuotationTermsSignatorySectionProps) {
  return (
    <>
      <Card className="border border-slate-200 dark:border-gray-800 bg-white dark:bg-[#131417]">
        <CardHeader>
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <span className="w-6 h-6 rounded-[4px] bg-blue-50 text-[#0167D6] dark:bg-blue-900/30 flex items-center justify-center text-xs">
              3
            </span>
            Terms &amp; Conditions, Project Timeline &amp; Deliverables
          </CardTitle>
          <CardDescription>
            Full WYSIWYG formatted terms, milestone stages, and client requirements
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <QuotationRichEditor
            value={termsContent}
            onChange={setTermsContent}
            onSaveText={handleSaveTerms}
            isSavingText={isSavingDefaultTerms}
            isSaveDisabled={!isTermsDirty}
            saveButtonText={isEdit ? "Save Terms" : "Save as Default"}
            saveButtonTitle={
              isEdit
                ? "Save terms & conditions directly to this quotation"
                : "Save current terms as default for future quotations"
            }
          />
        </CardContent>
      </Card>

      <Card className="border border-slate-200 dark:border-gray-800 bg-white dark:bg-[#131417]">
        <CardHeader>
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <span className="w-6 h-6 rounded-[4px] bg-blue-50 text-[#0167D6] dark:bg-blue-900/30 flex items-center justify-center text-xs">
              4
            </span>
            Company Signatory &amp; Email Dispatch
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-gray-300">
                Authorized Signatory Name
              </label>
              <Input
                value={signatoryName}
                onChange={(e) => setSignatoryName(e.target.value)}
                placeholder="Md. Sorower Jahan"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-gray-300">
                Signatory Title / Designation
              </label>
              <Input
                value={signatoryTitle}
                onChange={(e) => setSignatoryTitle(e.target.value)}
                placeholder="CEO | Okobiz"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-gray-300">
                Contact Phone Number
              </label>
              <Input
                value={signatoryPhone}
                onChange={(e) => setSignatoryPhone(e.target.value)}
                placeholder="+880 1973590937"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-gray-800 flex items-center gap-2 text-xs text-slate-600 dark:text-gray-400">
            <CheckCircle2 className="w-4 h-4 text-[#0167D6] shrink-0" />
            <span>
              Saving will store this quotation in <strong>Manage Quotations</strong> where you can print, edit, or delete it anytime.
            </span>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
