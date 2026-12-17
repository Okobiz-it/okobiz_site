"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface DocumentClientDetailsSectionProps {
  variant: "bill" | "quotation";
  refNo: string;
  setRefNo: (v: string) => void;
  quoteDate: string;
  setQuoteDate: (v: string) => void;
  clientName: string;
  setClientName: (v: string) => void;
  organizationName: string;
  setOrganizationName: (v: string) => void;
  phone: string;
  handlePhoneChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handlePhoneKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  email: string;
  setEmail: (v: string) => void;
  address: string;
  setAddress: (v: string) => void;
  subject: string;
  setSubject: (v: string) => void;
}

export function DocumentClientDetailsSection({
  variant,
  refNo,
  setRefNo,
  quoteDate,
  setQuoteDate,
  clientName,
  setClientName,
  organizationName,
  setOrganizationName,
  phone,
  handlePhoneChange,
  handlePhoneKeyDown,
  email,
  setEmail,
  address,
  setAddress,
  subject,
  setSubject,
}: DocumentClientDetailsSectionProps) {
  const isBill = variant === "bill";

  return (
    <Card className="border-slate-200 dark:border-gray-800 shadow-xs bg-white dark:bg-[#131417]">
      <CardHeader className="pb-3 border-b border-slate-100 dark:border-gray-800/80">
        <div className="flex items-center gap-2.5">
          <span className="flex items-center justify-center w-6 h-6 rounded-[4px] bg-blue-50 dark:bg-blue-900/40 text-xs font-bold text-[#0167D6]">
            1
          </span>
          <div>
            <CardTitle className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              Client &amp; Quotation Reference Details
            </CardTitle>
            <CardDescription className="text-xs text-slate-500 dark:text-gray-400">
              Basic client contact details and official quotation reference number
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-gray-300 block mb-1.5">
              Reference No. <span className="text-red-500">*</span>
            </label>
            <Input
              value={refNo}
              onChange={(e) => setRefNo(e.target.value)}
              placeholder={
                isBill
                  ? "e.g. okobiz/bizpos/003/12/26 or okobiz/bill/oct/004/26"
                  : "e.g. okobiz/quote/001/08/26"
              }
              required
              className="font-mono text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-gray-300 block mb-1.5">
              Quotation Date {isBill && <span className="text-red-500">*</span>}
            </label>
            <Input
              type="date"
              value={quoteDate}
              onChange={(e) => setQuoteDate(e.target.value)}
              required={isBill}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-gray-300 block mb-1.5">
              Client Name (Person) <span className="text-red-500">*</span>
            </label>
            <Input
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder={isBill ? "e.g. Mr. Rafiqul Islam or Brit Bangla (BD Legal)" : "e.g. Mr. Rafiqul Islam"}
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-gray-300 block mb-1.5">
              Organization / Company
            </label>
            <Input
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              placeholder="e.g. Apex Corporation Ltd."
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-gray-300 block mb-1.5">
              Client Phone / Mobile
            </label>
            <Input
              value={phone}
              onChange={handlePhoneChange}
              onKeyDown={handlePhoneKeyDown}
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="e.g. 01712345678 (numeric digits only)"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-gray-300 block mb-1.5">
              Client Email Address
            </label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. client@example.com"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-gray-300 block mb-1.5">
              Client Full Address
            </label>
            <Input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. House #12, Road #4, Sector #3, Uttara, Dhaka"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-gray-300 block mb-1.5">
              Quotation Subject <span className="text-red-500">*</span>
            </label>
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={
                isBill
                  ? "e.g. Due Bill for Website Design & Development of (bdlegal.org)"
                  : "e.g. Quotation for Custom ERP & POS Software System"
              }
              required
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
