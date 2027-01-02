"use client";

import React from "react";
import { X, Copy, ExternalLink, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import KycDocBlock from "@/components/platform-shared/KycDocBlock";
import { type RestaurantVerification, generateStrongPassword } from "./types";

interface RestobizVerificationModalsProps {
  inspectTarget: RestaurantVerification | null;
  showTradePdf: boolean;
  setShowTradePdf: React.Dispatch<React.SetStateAction<boolean>>;
  showDrugPdf: boolean;
  setShowDrugPdf: React.Dispatch<React.SetStateAction<boolean>>;
  onCloseInspect: () => void;
  onApproveFromInspect: (r: RestaurantVerification) => void;
  onRejectFromInspect: (r: RestaurantVerification) => void;
  copyText: (text: string, label: string) => void;

  approveTarget: RestaurantVerification | null;
  approvePassword: string;
  setApprovePassword: (v: string) => void;
  onCloseApprove: () => void;
  onSubmitApprove: (e: React.FormEvent) => void;

  rejectTarget: RestaurantVerification | null;
  rejectionReason: string;
  setRejectionReason: (v: string) => void;
  onCloseReject: () => void;
  onSubmitReject: (e: React.FormEvent) => void;

  submitting: boolean;
}

export default function RestobizVerificationModals({
  inspectTarget,
  showTradePdf,
  setShowTradePdf,
  showDrugPdf,
  setShowDrugPdf,
  onCloseInspect,
  onApproveFromInspect,
  onRejectFromInspect,
  copyText,
  approveTarget,
  approvePassword,
  setApprovePassword,
  onCloseApprove,
  onSubmitApprove,
  rejectTarget,
  rejectionReason,
  setRejectionReason,
  onCloseReject,
  onSubmitReject,
  submitting,
}: RestobizVerificationModalsProps) {
  return (
    <>
      {inspectTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Inspect Documents &amp; Payment · {inspectTarget.name}
                </h3>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Owner: {inspectTarget.owner_name || "—"} · {inspectTarget.contact_number || "—"}
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseInspect}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs overflow-y-auto flex-1 min-h-0">
              {(inspectTarget.payment_screenshot ||
                inspectTarget.sender_number ||
                (inspectTarget.payment_trx_id && !inspectTarget.is_demo)) && (
                <div className="rounded-xl border border-pink-200 bg-pink-50/30 dark:bg-pink-950/10 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-md bg-pink-600 !text-white font-bold flex items-center justify-center text-[11px]">
                        ৳
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white text-sm">
                        Payment Verification
                      </span>
                      <Badge className="bg-pink-100 text-pink-700 border-pink-200 text-[10px] font-bold">
                        {inspectTarget.payment_method || "MANUAL"}
                      </Badge>
                    </div>
                    <div className="text-xs font-semibold text-slate-600">
                      Amount:{" "}
                      <span className="text-pink-600 font-bold font-mono text-sm">
                        ৳{Number(inspectTarget.payment_amount || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-950 border border-pink-100 dark:border-slate-800">
                      <div className="text-[10px] font-bold uppercase text-slate-500">Sender Number</div>
                      <div className="font-mono font-bold text-slate-900 dark:text-white mt-0.5">
                        {inspectTarget.sender_number || "—"}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-950 border border-pink-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase text-slate-500">TrxID</div>
                        <div className="font-mono font-bold text-pink-600 mt-0.5 truncate">
                          {inspectTarget.payment_trx_id || "—"}
                        </div>
                      </div>
                      {inspectTarget.payment_trx_id && (
                        <button
                          type="button"
                          onClick={() => copyText(String(inspectTarget.payment_trx_id), "TrxID")}
                          className="text-slate-500 hover:text-slate-800 cursor-pointer shrink-0"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-950 border border-pink-100 dark:border-slate-800">
                      <div className="text-[10px] font-bold uppercase text-slate-500">Screenshot</div>
                      {inspectTarget.payment_screenshot ? (
                        <a
                          href={inspectTarget.payment_screenshot}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#0167D6] font-semibold mt-0.5 hover:underline"
                        >
                          <ExternalLink className="w-3 h-3" /> Open Slip
                        </a>
                      ) : (
                        <div className="text-slate-500 mt-0.5">—</div>
                      )}
                    </div>
                  </div>

                  {inspectTarget.payment_screenshot && (
                    <div className="bg-white dark:bg-slate-950 rounded-xl border border-pink-100 p-3">
                      <img
                        src={inspectTarget.payment_screenshot}
                        alt="Payment Screenshot"
                        className="max-h-56 mx-auto rounded-lg object-contain border border-slate-100"
                      />
                    </div>
                  )}
                </div>
              )}

              <KycDocBlock
                title="National ID (NID)"
                docNumber={inspectTarget.nid_number}
                frontUrl={inspectTarget.nid_front_doc}
                backUrl={inspectTarget.nid_back_doc}
                fallbackDocUrl={null}
                showPdfState={false}
                togglePdfState={() => {}}
              />

              <KycDocBlock
                title="Trade License"
                docNumber={inspectTarget.trade_license_number}
                frontUrl={inspectTarget.trade_license_doc}
                backUrl={null}
                fallbackDocUrl={null}
                showPdfState={showTradePdf}
                togglePdfState={() => setShowTradePdf((v) => !v)}
              />

              <KycDocBlock
                title="Drug / Food License"
                docNumber={inspectTarget.drug_license_number}
                frontUrl={inspectTarget.drug_license_doc}
                backUrl={null}
                fallbackDocUrl={null}
                showPdfState={showDrugPdf}
                togglePdfState={() => setShowDrugPdf((v) => !v)}
              />

              {inspectTarget.rejection_reason && (
                <div className="rounded-xl border border-red-200 bg-red-50/70 p-3 text-red-700 text-xs">
                  <div className="font-bold">Previous Rejection Reason</div>
                  <div className="mt-0.5">{inspectTarget.rejection_reason}</div>
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 flex items-center justify-end gap-2 shrink-0">
              <Button type="button" variant="outline" onClick={onCloseInspect} className="h-8 text-xs cursor-pointer">
                Close
              </Button>
              {String(inspectTarget.status || "").toUpperCase() !== "REJECTED" && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => onRejectFromInspect(inspectTarget)}
                  className="h-8 text-xs border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5 mr-1" /> Reject
                </Button>
              )}
              {String(inspectTarget.status || "").toUpperCase() !== "APPROVED" && (
                <Button
                  type="button"
                  disabled={submitting}
                  onClick={() => onApproveFromInspect(inspectTarget)}
                  className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 !text-white cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5 mr-1" /> Approve
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {approveTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Approve Restaurant · {approveTarget.name}
              </h3>
              <button
                type="button"
                onClick={onCloseApprove}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={onSubmitApprove} autoComplete="off" className="p-5 space-y-3 text-xs">
              <p className="text-slate-600 dark:text-slate-300">
                Activates the restaurant account and subscription dates. Optionally set an owner login password (min 6 chars) to email them.
              </p>
              <div className="flex gap-2">
                <Input
                  name="restobiz_approve_password"
                  autoComplete="new-password"
                  value={approvePassword}
                  onChange={(e) => setApprovePassword(e.target.value)}
                  placeholder="Optional owner password (min 6 chars)"
                  className="font-mono"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setApprovePassword(generateStrongPassword())}
                  className="cursor-pointer shrink-0"
                >
                  Generate
                </Button>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={onCloseApprove} className="cursor-pointer">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-emerald-600 hover:bg-emerald-700 !text-white cursor-pointer"
                >
                  {submitting ? "Approving..." : "Confirm Approve"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {rejectTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Reject Restaurant · {rejectTarget.name}
              </h3>
              <button
                type="button"
                onClick={onCloseReject}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={onSubmitReject} className="p-5 space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Rejection Reason</label>
                <textarea
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Explain why the registration was rejected (sent via email)..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 bg-white dark:bg-slate-950"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={onCloseReject} className="cursor-pointer">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-red-600 hover:bg-red-700 !text-white cursor-pointer"
                >
                  {submitting ? "Rejecting..." : "Confirm Reject"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
