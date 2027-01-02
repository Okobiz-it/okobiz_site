"use client";

import React from "react";
import {
  Eye,
  KeyRound,
  MessageCircle,
  Check,
  X,
  User,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CrmPagination } from "@/components/crm/crm-ui";
import {
  type PharmacyVerification,
  hasAnyKycOrPayment,
  normalizeWhatsAppPhone,
} from "./types";

interface PharmaciesTableProps {
  loading: boolean;
  tabItems: PharmacyVerification[];
  page: number;
  limit: number;
  totalPages: number;
  totalItems: number;
  submittingAction: boolean;
  getStatusBadge: (status?: string) => string;
  onPageChange: (page: number) => void;
  onInspect: (biz: PharmacyVerification) => void;
  onOpenPassword: (biz: PharmacyVerification) => void;
  onApprove: (biz: PharmacyVerification) => void;
  onReject: (biz: PharmacyVerification) => void;
}

export default function PharmaciesTable({
  loading,
  tabItems,
  page,
  limit,
  totalPages,
  totalItems,
  submittingAction,
  getStatusBadge,
  onPageChange,
  onInspect,
  onOpenPassword,
  onApprove,
  onReject,
}: PharmaciesTableProps) {
  return (
    <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50/90 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-600">
            <tr>
              <th className="py-3 px-4">Pharmacy</th>
              <th className="py-3 px-3">Owner Contact</th>
              <th className="py-3 px-3">KYC Documents</th>
              <th className="py-3 px-3">Password</th>
              <th className="py-3 px-3">Quick WhatsApp</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-slate-500">
                  Loading pharmacy registrations...
                </td>
              </tr>
            ) : tabItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-slate-500">
                  No pharmacy registrations match the current filters.
                </td>
              </tr>
            ) : (
              tabItems.map((biz) => {
                const phoneNumber = biz.phone || biz.owner?.phone || "";
                const waPhone = normalizeWhatsAppPhone(phoneNumber);
                const planName = biz.subscription?.plan?.name || biz.tier || "Standard";
                const amountVal = biz.payment?.amount ?? biz.manualPaymentAmount ?? 0;
                const docsPresent = hasAnyKycOrPayment(biz);
                const statusUpper = String(biz.verificationStatus || "").toUpperCase();

                return (
                  <tr
                    key={biz.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition"
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-white text-[13px]">
                        {biz.name}
                      </div>
                      {biz.address && (
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span>{biz.address}</span>
                        </div>
                      )}
                      <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                        <Badge className="bg-[#0167D6] !text-white border-0 text-[10px] font-bold">
                          {biz.isDemo
                            ? `DEMO · ${planName}`
                            : `${planName} · ${biz.pendingBillingCycle || "MONTHLY"}`}
                        </Badge>
                        {Number(amountVal) > 0 && (
                          <Badge className="bg-pink-50 text-pink-700 border-pink-200 text-[10px] font-bold">
                            ৳{Number(amountVal).toLocaleString("en-IN")}
                          </Badge>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 space-y-0.5">
                      <div className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        {biz.owner?.name || "—"}
                      </div>
                      {phoneNumber && (
                        <div className="text-[11px] text-[#0167D6] flex items-center gap-1 font-mono">
                          <Phone className="w-3 h-3" /> {phoneNumber}
                        </div>
                      )}
                      {(biz.email || biz.owner?.email) && (
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1">
                          <Mail className="w-3 h-3 text-slate-400" />
                          {biz.email || biz.owner?.email}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-3 space-y-1">
                      <div className="text-[11px]">
                        <span className="text-slate-500 font-semibold">NID: </span>
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {biz.nidNumber || (biz.nidFrontUrl ? "Uploaded" : "—")}
                        </span>
                      </div>
                      <div className="text-[11px]">
                        <span className="text-slate-500 font-semibold">TRADE: </span>
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {biz.tradeLicenseNumber ||
                            (biz.tradeLicenseFrontUrl || biz.tradeLicenseDocUrl ? "Uploaded" : "—")}
                        </span>
                      </div>
                      <div className="text-[11px]">
                        <span className="text-slate-500 font-semibold">DRUG: </span>
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {biz.drugLicenseNumber ||
                            (biz.drugLicenseFrontUrl || biz.drugLicenseDocUrl ? "Uploaded" : "—")}
                        </span>
                      </div>
                      {docsPresent ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => onInspect(biz)}
                          className="h-7 px-2.5 text-[11px] border-blue-200 text-[#0167D6] hover:bg-blue-50 cursor-pointer mt-1 font-semibold"
                        >
                          <Eye className="w-3 h-3 mr-1" /> Inspect Docs
                        </Button>
                      ) : (
                        <span className="inline-block text-[10px] text-slate-500 italic">
                          No KYC Docs
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 space-y-1">
                      {biz.generatedPassword && (
                        <div className="font-mono text-[10px] text-slate-600">
                          Pass:{" "}
                          <strong className="text-slate-900 dark:text-white">
                            {biz.generatedPassword}
                          </strong>
                        </div>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => onOpenPassword(biz)}
                        className="h-8 px-2.5 text-[11px] border-amber-300 text-amber-800 bg-amber-50/70 hover:bg-amber-100 cursor-pointer font-semibold"
                      >
                        <KeyRound className="w-3 h-3 mr-1" />{" "}
                        {biz.hasGeneratedPassword ? "Reset Password" : "Generate Password"}
                      </Button>
                    </td>

                    <td className="py-3.5 px-3">
                      {waPhone ? (
                        <a
                          href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                            `Hello ${biz.owner?.name || biz.name}, regarding your BizPharma registration...`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 !text-white text-[11px] font-semibold transition"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                        </a>
                      ) : (
                        <span className="text-slate-500 text-[11px]">No phone</span>
                      )}
                    </td>

                    <td className="py-3.5 px-3">
                      <Badge
                        className={`text-[10px] font-bold uppercase ${getStatusBadge(
                          biz.verificationStatus
                        )}`}
                      >
                        {statusUpper.replace(/_/g, " ")}
                      </Badge>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {statusUpper !== "ACTIVE" && (
                          <Button
                            type="button"
                            size="sm"
                            disabled={submittingAction}
                            onClick={() => onApprove(biz)}
                            className="h-8 px-3 text-[11px] bg-emerald-600 hover:bg-emerald-700 !text-white cursor-pointer font-semibold"
                          >
                            <Check className="w-3 h-3 mr-1" /> Approve
                          </Button>
                        )}
                        {statusUpper !== "REJECTED" && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={submittingAction}
                            onClick={() => onReject(biz)}
                            className="h-8 px-3 text-[11px] border-red-200 text-red-600 hover:bg-red-50 cursor-pointer font-semibold"
                          >
                            <X className="w-3 h-3 mr-1" /> Reject
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <CrmPagination
        currentPage={page}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={tabItems.length === 0 ? 0 : (page - 1) * limit + 1}
        endIndex={Math.min(page * limit, totalItems)}
        itemLabel="pharmacies"
        onPageChange={onPageChange}
      />
    </Card>
  );
}
