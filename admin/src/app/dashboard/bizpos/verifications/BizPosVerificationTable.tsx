"use client";

import React from "react";
import {
  Eye,
  KeyRound,
  MessageCircle,
  Check,
  X,
  Trash2,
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
  type BusinessRecord,
  normalizeWhatsAppPhone,
  hasKycOrPaymentDocs,
  generateRandomPassword,
} from "./types";

interface BizPosVerificationTableProps {
  loading: boolean;
  pagination: {
    pageItems: BusinessRecord[];
    currentPage: number;
    totalPages: number;
    totalItems: number;
    startIndex: number;
    endIndex: number;
  };
  submittingAction: boolean;
  getStatusBadge: (status?: string) => string;
  setCurrentPage: (p: number) => void;
  setInspectTarget: (b: BusinessRecord | null) => void;
  setShowEmbeddedPdf: (v: boolean) => void;
  setPasswordTarget: (b: BusinessRecord | null) => void;
  setCustomPassword: (v: string) => void;
  handleApprove: (b: BusinessRecord) => void;
  setRejectTarget: (b: BusinessRecord | null) => void;
  setRejectionReason: (v: string) => void;
  handleDelete: (b: BusinessRecord) => void;
}

export default function BizPosVerificationTable({
  loading,
  pagination,
  submittingAction,
  getStatusBadge,
  setCurrentPage,
  setInspectTarget,
  setShowEmbeddedPdf,
  setPasswordTarget,
  setCustomPassword,
  handleApprove,
  setRejectTarget,
  setRejectionReason,
  handleDelete,
}: BizPosVerificationTableProps) {
  return (
      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50/90 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4">Business</th>
                <th className="py-3 px-3">Owner Contact</th>
                <th className="py-3 px-3">Documents</th>
                <th className="py-3 px-3">Password</th>
                <th className="py-3 px-3">Quick WhatsApp</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Loading registrations...
                  </td>
                </tr>
              ) : pagination.pageItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    No business registrations match the current filters.
                  </td>
                </tr>
              ) : (
                pagination.pageItems.map((biz) => {
                  const phoneNumber = biz.contact_number || biz.phone || "";
                  const waPhone = normalizeWhatsAppPhone(phoneNumber);
                  const planLabel = biz.is_demo
                    ? `${biz.plan?.trial_days || 3} DAYS DEMO`
                    : `${biz.plan?.name || "Standard"} · ${biz.billing_cycle || "MONTHLY"}`;
                  const docsPresent = hasKycOrPaymentDocs(biz);
                  const statusUpper = String(biz.status || "PENDING").toUpperCase();

                  return (
                    <tr
                      key={String(biz.id)}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition"
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {biz.name || `Business #${biz.id}`}
                        </div>
                        {(biz.address || biz.city) && (
                          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <span>{[biz.address, biz.city].filter(Boolean).join(", ")}</span>
                          </div>
                        )}
                        <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                          <Badge className="bg-[#0167D6] !text-white border-0 text-[10px] font-bold">
                            {planLabel}
                          </Badge>
                          {Number(biz.payment_amount || 0) > 0 && (
                            <Badge className="bg-pink-50 text-pink-700 border-pink-200 text-[10px] font-bold">
                              ৳{Number(biz.payment_amount).toLocaleString("en-IN")}
                            </Badge>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 space-y-0.5">
                        <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                          <User className="w-3 h-3 text-slate-400" />
                          {biz.owner_name || "—"}
                        </div>
                        {phoneNumber && (
                          <div className="text-[11px] text-[#0167D6] flex items-center gap-1 font-mono">
                            <Phone className="w-3 h-3" /> {phoneNumber}
                          </div>
                        )}
                        {biz.email && (
                          <div className="text-[11px] text-slate-500 flex items-center gap-1">
                            <Mail className="w-3 h-3 text-slate-400" /> {biz.email}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-3 space-y-1">
                        <div className="text-[11px]">
                          <span className="text-slate-400 font-semibold">NID: </span>
                          <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                            {biz.nid_number || (biz.nid_front ? "Uploaded" : "—")}
                          </span>
                        </div>
                        <div className="text-[11px]">
                          <span className="text-slate-400 font-semibold">TRADE LIC: </span>
                          <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                            {biz.trade_license_number || (biz.trade_license_doc ? "Uploaded" : "—")}
                          </span>
                        </div>
                        {docsPresent ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setShowEmbeddedPdf(false);
                              setInspectTarget(biz);
                            }}
                            className="h-6 px-2 text-[10px] border-emerald-200 text-emerald-700 hover:bg-emerald-50 cursor-pointer mt-1"
                          >
                            <Eye className="w-3 h-3 mr-1" /> Inspect Docs
                          </Button>
                        ) : (
                          <span className="inline-block text-[10px] text-slate-400 italic mt-0.5">
                            No KYC Docs
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 space-y-1">
                        {biz.initial_password && (
                          <div className="font-mono text-[10px] text-slate-500">
                            Pass: <strong className="text-slate-700 dark:text-slate-300">{biz.initial_password}</strong>
                          </div>
                        )}
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setPasswordTarget(biz);
                            setCustomPassword(biz.initial_password || generateRandomPassword());
                          }}
                          className="h-7 px-2.5 text-[11px] border-amber-300 text-amber-800 bg-amber-50/60 hover:bg-amber-100 cursor-pointer"
                        >
                          <KeyRound className="w-3 h-3 mr-1" />{" "}
                          {biz.initial_password ? "Reset Password" : "Generate Password"}
                        </Button>
                      </td>

                      <td className="py-3.5 px-3">
                        {waPhone ? (
                          <a
                            href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                              `Hello ${biz.owner_name || biz.name || ""}, regarding your BizPOS registration...`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 !text-white text-[11px] font-semibold transition"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                          </a>
                        ) : (
                          <span className="text-slate-400 text-[11px]">No phone</span>
                        )}
                      </td>

                      <td className="py-3.5 px-3">
                        <Badge className={`text-[10px] font-bold uppercase ${getStatusBadge(biz.status)}`}>
                          {statusUpper === "PENDING" ? "PENDING REVIEW" : statusUpper}
                        </Badge>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {statusUpper !== "APPROVED" && (
                            <Button
                              type="button"
                              size="sm"
                              disabled={submittingAction}
                              onClick={() => handleApprove(biz)}
                              className="h-7 px-2.5 text-[11px] bg-emerald-600 hover:bg-emerald-700 !text-white cursor-pointer"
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
                              onClick={() => {
                                setRejectTarget(biz);
                                setRejectionReason("");
                              }}
                              className="h-7 px-2.5 text-[11px] border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                            >
                              <X className="w-3 h-3 mr-1" /> Reject
                            </Button>
                          )}
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={submittingAction}
                            onClick={() => handleDelete(biz)}
                            className="h-7 px-2.5 text-[11px] border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3 mr-1" /> Delete
                          </Button>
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
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          startIndex={pagination.startIndex}
          endIndex={pagination.endIndex}
          itemLabel="applications"
          onPageChange={setCurrentPage}
        />
      </Card>
  );
}
