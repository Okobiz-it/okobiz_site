"use client";

import React from "react";
import { Eye, Check, X, User, Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CrmPagination } from "@/components/crm/crm-ui";
import {
  type RestaurantVerification,
  getPlanName,
  getRestaurantId,
  hasAnyRestobizDocs,
  normalizeWhatsAppPhone,
} from "./types";

interface RestobizVerificationsTableProps {
  loading: boolean;
  items: RestaurantVerification[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  submitting: boolean;
  onPageChange: (page: number) => void;
  onInspect: (r: RestaurantVerification) => void;
  onApprove: (r: RestaurantVerification) => void;
  onReject: (r: RestaurantVerification) => void;
}

function getStatusBadge(status?: string): string {
  const s = String(status || "PENDING").toUpperCase();
  if (s === "APPROVED" || s === "ACTIVE") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (s === "REJECTED") return "bg-red-50 text-red-700 border-red-200";
  if (s === "SUSPENDED") return "bg-slate-100 text-slate-700 border-slate-200";
  return "bg-amber-50 text-amber-800 border-amber-200";
}

export default function RestobizVerificationsTable({
  loading,
  items,
  currentPage,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  submitting,
  onPageChange,
  onInspect,
  onApprove,
  onReject,
}: RestobizVerificationsTableProps) {
  return (
    <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50/90 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-600">
            <tr>
              <th className="py-3 px-4">Restaurant</th>
              <th className="py-3 px-3">Owner Contact</th>
              <th className="py-3 px-3">Payment / Trx ID</th>
              <th className="py-3 px-3">KYC Documents</th>
              <th className="py-3 px-3">Quick WhatsApp</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-slate-500">
                  Loading restaurant registrations...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-slate-500">
                  No restaurant verification requests match the current filters.
                </td>
              </tr>
            ) : (
              items.map((r) => {
                const rid = getRestaurantId(r);
                const planName = getPlanName(r);
                const waPhone = normalizeWhatsAppPhone(r.contact_number);
                const docsPresent = hasAnyRestobizDocs(r);
                const statusUpper = String(r.status || "PENDING").toUpperCase();

                return (
                  <tr key={rid} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-white text-[13px]">
                        {r.name}
                      </div>
                      {r.address && (
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span>{r.address}</span>
                        </div>
                      )}
                      <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                        <Badge className="bg-[#0167D6] !text-white border-0 text-[10px] font-bold">
                          {r.is_demo
                            ? `DEMO · ${planName}`
                            : `${planName} · ${r.billing_cycle || "MONTHLY"}`}
                        </Badge>
                        {r.has_paid_license_fee && (
                          <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold">
                            License Paid
                          </Badge>
                        )}
                        {r.createdAt && (
                          <span className="text-[10px] text-slate-500">
                            {new Date(r.createdAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      {(r.demo_expires_at || r.subscription_end) && (
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          {r.demo_expires_at
                            ? `Demo expires: ${new Date(r.demo_expires_at).toLocaleDateString()}`
                            : `Sub ends: ${new Date(r.subscription_end!).toLocaleDateString()}`}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-3 space-y-0.5">
                      <div className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        {r.owner_name || "—"}
                      </div>
                      {r.contact_number && (
                        <div className="text-[11px] text-[#0167D6] flex items-center gap-1 font-mono">
                          <Phone className="w-3 h-3" /> {r.contact_number}
                        </div>
                      )}
                      {r.email && (
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1">
                          <Mail className="w-3 h-3 text-slate-400" />
                          {r.email}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-3 space-y-0.5">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {r.payment_method || (r.is_demo ? "Free Demo" : "—")}
                      </div>
                      {r.sender_number && (
                        <div className="font-mono text-[10px] text-slate-500">
                          From: {r.sender_number}
                        </div>
                      )}
                      {r.payment_trx_id && (
                        <div className="font-mono text-[11px] text-pink-600 font-semibold">
                          {r.payment_trx_id}
                        </div>
                      )}
                      {Number(r.payment_amount || 0) > 0 && (
                        <Badge className="bg-pink-50 text-pink-700 border-pink-200 text-[10px] font-bold">
                          ৳{Number(r.payment_amount).toLocaleString("en-IN")}
                        </Badge>
                      )}
                    </td>

                    <td className="py-3.5 px-3 space-y-1">
                      <div className="text-[11px]">
                        <span className="text-slate-500 font-semibold">NID: </span>
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {r.nid_number || (r.nid_front_doc ? "Uploaded" : "—")}
                        </span>
                      </div>
                      <div className="text-[11px]">
                        <span className="text-slate-500 font-semibold">TRADE: </span>
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {r.trade_license_number || (r.trade_license_doc ? "Uploaded" : "—")}
                        </span>
                      </div>
                      <div className="text-[11px]">
                        <span className="text-slate-500 font-semibold">DRUG: </span>
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {r.drug_license_number || (r.drug_license_doc ? "Uploaded" : "—")}
                        </span>
                      </div>
                      {docsPresent ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => onInspect(r)}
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

                    <td className="py-3.5 px-3">
                      {waPhone ? (
                        <a
                          href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                            `Hello ${r.owner_name || r.name || ""}, regarding your Restobiz registration...`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 !text-white text-[11px] font-semibold transition whitespace-nowrap"
                        >
                          <MessageCircle className="w-3.5 h-3.5 shrink-0" /> WhatsApp
                        </a>
                      ) : (
                        <span className="text-[11px] text-slate-400">No phone</span>
                      )}
                    </td>

                    <td className="py-3.5 px-3">
                      <Badge className={`text-[10px] font-bold ${getStatusBadge(r.status)}`}>
                        {statusUpper}
                      </Badge>
                      {statusUpper === "REJECTED" && r.rejection_reason && (
                        <div
                          className="text-[10px] text-red-600 mt-1 max-w-[160px] truncate"
                          title={r.rejection_reason}
                        >
                          {r.rejection_reason}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {statusUpper !== "APPROVED" && (
                          <Button
                            type="button"
                            size="sm"
                            disabled={submitting}
                            onClick={() => onApprove(r)}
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
                            disabled={submitting}
                            onClick={() => onReject(r)}
                            className="h-7 px-2.5 text-[11px] border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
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
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        itemLabel="registrations"
        onPageChange={onPageChange}
      />
    </Card>
  );
}
