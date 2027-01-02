"use client";

import React from "react";
import { X, Copy, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import KycDocBlock from "@/components/platform-shared/KycDocBlock";
import { type PharmacyVerification, generateRandomPassword } from "./types";

interface VerificationModalsProps {
  inspectTarget: PharmacyVerification | null;
  loadingInspect: boolean;
  showTradePdf: boolean;
  setShowTradePdf: React.Dispatch<React.SetStateAction<boolean>>;
  showDrugPdf: boolean;
  setShowDrugPdf: React.Dispatch<React.SetStateAction<boolean>>;
  onCloseInspect: () => void;
  copyText: (text: string, label: string) => void;

  passwordTarget: PharmacyVerification | null;
  customPassword: string;
  setCustomPassword: React.Dispatch<React.SetStateAction<string>>;
  sendPasswordEmail: boolean;
  setSendPasswordEmail: React.Dispatch<React.SetStateAction<boolean>>;
  onClosePassword: () => void;
  onSubmitPassword: (e: React.FormEvent) => void;

  rejectTarget: { kind: "verification" | "renewal"; id: string; name: string } | null;
  rejectionReason: string;
  setRejectionReason: React.Dispatch<React.SetStateAction<string>>;
  onCloseReject: () => void;
  onSubmitReject: (e: React.FormEvent) => void;

  approveTarget: { kind: "verification" | "renewal"; id: string; name: string; subtitle?: string } | null;
  approvalNotes: string;
  setApprovalNotes: React.Dispatch<React.SetStateAction<string>>;
  onCloseApprove: () => void;
  onSubmitApprove: (e: React.FormEvent) => void;

  submittingAction: boolean;
}

export default function VerificationModals({
  inspectTarget,
  loadingInspect,
  showTradePdf,
  setShowTradePdf,
  showDrugPdf,
  setShowDrugPdf,
  onCloseInspect,
  copyText,
  passwordTarget,
  customPassword,
  setCustomPassword,
  sendPasswordEmail,
  setSendPasswordEmail,
  onClosePassword,
  onSubmitPassword,
  rejectTarget,
  rejectionReason,
  setRejectionReason,
  onCloseReject,
  onSubmitReject,
  approveTarget,
  approvalNotes,
  setApprovalNotes,
  onCloseApprove,
  onSubmitApprove,
  submittingAction,
}: VerificationModalsProps) {
  return (
    <>
      {inspectTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Inspect Documents &amp; Payment · {inspectTarget.name}
                </h3>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Owner: {inspectTarget.owner?.name || "—"} · {inspectTarget.phone || "—"}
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
              {loadingInspect && (
                <div className="text-center text-slate-500 py-2">Refreshing latest KYC details...</div>
              )}

              {(inspectTarget.payment ||
                inspectTarget.manualPaymentTrxId ||
                inspectTarget.manualPaymentDocUrl) && (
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
                        {inspectTarget.payment?.paymentMethod || inspectTarget.paymentMethod || "MANUAL"}
                      </Badge>
                    </div>
                    <div className="text-xs font-semibold text-slate-600">
                      Amount:{" "}
                      <span className="text-pink-600 font-bold font-mono text-sm">
                        ৳
                        {Number(
                          inspectTarget.payment?.amount ?? inspectTarget.manualPaymentAmount ?? 0
                        ).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-950 border border-pink-100 dark:border-slate-800">
                      <div className="text-[10px] font-bold uppercase text-slate-500">Sender Number</div>
                      <div className="font-mono font-bold text-slate-900 dark:text-white mt-0.5">
                        {inspectTarget.manualPaymentNumber || inspectTarget.payment?.senderNumber || "—"}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-950 border border-pink-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase text-slate-500">
                          Transaction ID (TrxID)
                        </div>
                        <div className="font-mono font-bold text-pink-600 mt-0.5 truncate">
                          {inspectTarget.manualPaymentTrxId || inspectTarget.payment?.tranId || "—"}
                        </div>
                      </div>
                      {(inspectTarget.manualPaymentTrxId || inspectTarget.payment?.tranId) && (
                        <button
                          type="button"
                          onClick={() =>
                            copyText(
                              String(inspectTarget.manualPaymentTrxId || inspectTarget.payment?.tranId),
                              "TrxID"
                            )
                          }
                          className="text-slate-500 hover:text-slate-800 cursor-pointer shrink-0"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-950 border border-pink-100 dark:border-slate-800">
                      <div className="text-[10px] font-bold uppercase text-slate-500">
                        Voucher / Payment Slip
                      </div>
                      {inspectTarget.manualPaymentDocUrl || inspectTarget.payment?.screenshotUrl ? (
                        <a
                          href={
                            inspectTarget.manualPaymentDocUrl ||
                            inspectTarget.payment?.screenshotUrl ||
                            "#"
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#0167D6] font-semibold mt-0.5 hover:underline"
                        >
                          <ExternalLink className="w-3 h-3" /> Open Slip
                        </a>
                      ) : (
                        <div className="font-mono font-semibold text-slate-700 mt-0.5">
                          {inspectTarget.voucherNumber || inspectTarget.payment?.voucherNumber || "—"}
                        </div>
                      )}
                    </div>
                  </div>

                  {(inspectTarget.manualPaymentDocUrl || inspectTarget.payment?.screenshotUrl) && (
                    <div className="bg-white dark:bg-slate-950 rounded-xl border border-pink-100 p-3">
                      <img
                        src={
                          inspectTarget.manualPaymentDocUrl ||
                          inspectTarget.payment?.screenshotUrl ||
                          ""
                        }
                        alt="Payment Slip"
                        className="max-h-56 mx-auto rounded-lg object-contain border border-slate-100"
                      />
                    </div>
                  )}
                </div>
              )}

              <KycDocBlock
                title="National ID (NID)"
                docNumber={inspectTarget.nidNumber}
                frontUrl={inspectTarget.nidFrontUrl}
                backUrl={inspectTarget.nidBackUrl}
                fallbackDocUrl={inspectTarget.nidDocUrl}
                showPdfState={false}
                togglePdfState={() => {}}
              />

              <KycDocBlock
                title="Trade License"
                docNumber={inspectTarget.tradeLicenseNumber}
                frontUrl={inspectTarget.tradeLicenseFrontUrl}
                backUrl={inspectTarget.tradeLicenseBackUrl}
                fallbackDocUrl={inspectTarget.tradeLicenseDocUrl}
                showPdfState={showTradePdf}
                togglePdfState={() => setShowTradePdf((v) => !v)}
              />

              <KycDocBlock
                title="Drug License (DGDA)"
                docNumber={inspectTarget.drugLicenseNumber}
                frontUrl={inspectTarget.drugLicenseFrontUrl}
                backUrl={inspectTarget.drugLicenseBackUrl}
                fallbackDocUrl={inspectTarget.drugLicenseDocUrl}
                showPdfState={showDrugPdf}
                togglePdfState={() => setShowDrugPdf((v) => !v)}
              />
            </div>
          </div>
        </div>
      )}

      {passwordTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Set Owner Password · {passwordTarget.name}
              </h3>
              <button
                type="button"
                onClick={onClosePassword}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={onSubmitPassword} className="p-5 space-y-3 text-xs">
              <div className="flex gap-2">
                <Input
                  value={customPassword}
                  onChange={(e) => setCustomPassword(e.target.value)}
                  placeholder="Enter custom password (optional)"
                  className="font-mono"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCustomPassword(generateRandomPassword())}
                  className="cursor-pointer shrink-0"
                >
                  Regenerate
                </Button>
              </div>
              <label className="flex items-center gap-2 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendPasswordEmail}
                  onChange={(e) => setSendPasswordEmail(e.target.checked)}
                />
                Send password email to pharmacy owner
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={onClosePassword} className="cursor-pointer">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submittingAction}
                  className="bg-[#0167D6] hover:bg-blue-700 !text-white cursor-pointer"
                >
                  {submittingAction ? "Saving..." : "Generate & Save"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {approveTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  {approveTarget.kind === "renewal" ? "Approve Renewal / Upgrade" : "Approve Pharmacy"} · {approveTarget.name}
                </h3>
                {approveTarget.subtitle && (
                  <p className="text-[11px] text-slate-500 mt-0.5">{approveTarget.subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onCloseApprove}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={onSubmitApprove} className="p-5 space-y-3 text-xs">
              {approveTarget.kind === "verification" ? (
                <div>
                  <label className="font-semibold block mb-1">Approval Notes (Optional)</label>
                  <textarea
                    rows={3}
                    value={approvalNotes}
                    onChange={(e) => setApprovalNotes(e.target.value)}
                    placeholder="Optional internal or welcome notes for this pharmacy..."
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 bg-white dark:bg-slate-950"
                  />
                </div>
              ) : (
                <p className="text-slate-600 dark:text-slate-300">
                  Confirm manual payment approval and activate the renewal/upgrade subscription for{" "}
                  <span className="font-semibold">{approveTarget.name}</span>?
                </p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={onCloseApprove} className="cursor-pointer">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submittingAction}
                  className="bg-emerald-600 hover:bg-emerald-700 !text-white cursor-pointer"
                >
                  {submittingAction ? "Approving..." : "Confirm Approve"}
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
                Reject · {rejectTarget.name}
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
                  placeholder="Explain why it was rejected..."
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
                  disabled={submittingAction}
                  className="bg-red-600 hover:bg-red-700 !text-white cursor-pointer"
                >
                  {submittingAction ? "Rejecting..." : "Confirm Reject"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
