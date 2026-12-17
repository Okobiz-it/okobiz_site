"use client";

import React from "react";
import { X, Copy, ExternalLink, FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { type BusinessRecord, generateRandomPassword, isPdfUrl } from "./types";

interface BizPosVerificationModalsProps {
  inspectTarget: BusinessRecord | null;
  setInspectTarget: (b: BusinessRecord | null) => void;
  showEmbeddedPdf: boolean;
  setShowEmbeddedPdf: React.Dispatch<React.SetStateAction<boolean>>;
  copyText: (text: string, label: string) => void;
  passwordTarget: BusinessRecord | null;
  setPasswordTarget: (b: BusinessRecord | null) => void;
  customPassword: string;
  setCustomPassword: (v: string) => void;
  handleSetPassword: (e: React.FormEvent) => void;
  rejectTarget: BusinessRecord | null;
  setRejectTarget: (b: BusinessRecord | null) => void;
  rejectionReason: string;
  setRejectionReason: (v: string) => void;
  handleReject: (e: React.FormEvent) => void;
  submittingAction: boolean;
}

export default function BizPosVerificationModals({
  inspectTarget,
  setInspectTarget,
  showEmbeddedPdf,
  setShowEmbeddedPdf,
  copyText,
  passwordTarget,
  setPasswordTarget,
  customPassword,
  setCustomPassword,
  handleSetPassword,
  rejectTarget,
  setRejectTarget,
  rejectionReason,
  setRejectionReason,
  handleReject,
  submittingAction,
}: BizPosVerificationModalsProps) {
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
                <p className="text-[11px] text-slate-500">
                  Owner: {inspectTarget.owner_name || "—"} · {inspectTarget.contact_number || "—"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectTarget(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs overflow-y-auto flex-1 min-h-0">
              {/* bKash / Payment Verification Card — only show bKash details when payment_method is MANUAL_BKASH or bKash slip/trx exists */}
              {(inspectTarget.payment_method === "MANUAL_BKASH" ||
                inspectTarget.payment_screenshot ||
                (inspectTarget.payment_trx_id && !inspectTarget.is_demo) ||
                inspectTarget.payment_sender_number) && (
                <div className="rounded-xl border border-pink-200 bg-pink-50/30 dark:bg-pink-950/10 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-md bg-pink-600 text-white font-bold flex items-center justify-center text-[11px]">
                        ৳
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white text-sm">
                        bKash Payment Verification
                      </span>
                      {inspectTarget.payment_method && (
                        <Badge className="bg-pink-100 text-pink-700 border-pink-200 text-[10px] font-bold">
                          {inspectTarget.payment_method}
                        </Badge>
                      )}
                    </div>
                    {inspectTarget.payment_amount && (
                      <div className="text-xs font-semibold text-slate-500">
                        Total Verified Amount:{" "}
                        <span className="text-pink-600 font-bold font-mono text-sm">
                          ৳{Number(inspectTarget.payment_amount).toLocaleString("en-IN")}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-950 border border-pink-100 dark:border-slate-800">
                      <div className="text-[10px] font-bold uppercase text-slate-400">
                        Sender bKash Number
                      </div>
                      <div className="font-mono font-bold text-slate-900 dark:text-white mt-0.5">
                        {inspectTarget.payment_sender_number || "—"}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-950 border border-pink-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          Transaction ID (TrxID)
                        </div>
                        <div className="font-mono font-bold text-pink-600 mt-0.5 truncate">
                          {inspectTarget.payment_trx_id || "—"}
                        </div>
                      </div>
                      {inspectTarget.payment_trx_id && (
                        <button
                          type="button"
                          onClick={() => copyText(String(inspectTarget.payment_trx_id), "TrxID")}
                          className="text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
                          title="Copy TrxID"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-950 border border-pink-100 dark:border-slate-800">
                      <div className="text-[10px] font-bold uppercase text-slate-400">
                        Payment Screenshot / Slip
                      </div>
                      {inspectTarget.payment_screenshot ? (
                        <a
                          href={inspectTarget.payment_screenshot}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-teal-600 font-semibold mt-0.5 hover:underline"
                        >
                          <ExternalLink className="w-3 h-3" /> Open Full Slip
                        </a>
                      ) : (
                        <div className="text-slate-400 mt-0.5">Not uploaded</div>
                      )}
                    </div>
                  </div>

                  {inspectTarget.payment_screenshot && (
                    <div className="bg-white dark:bg-slate-950 rounded-xl border border-pink-100 dark:border-slate-800 p-3">
                      <div className="text-[11px] font-semibold text-pink-700 mb-2">
                        Payment Slip Preview
                      </div>
                      <img
                        src={inspectTarget.payment_screenshot}
                        alt="Payment Slip Preview"
                        className="max-h-56 mx-auto rounded-lg object-contain border border-slate-100"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* NID Card (Front) & (Back) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                  <div className="font-bold text-slate-800 dark:text-slate-200">
                    NID Card (Front)
                  </div>
                  {inspectTarget.nid_front ? (
                    <>
                      <img
                        src={inspectTarget.nid_front}
                        alt="NID Front"
                        className="w-full h-40 object-cover rounded-lg border border-slate-100 bg-slate-50"
                      />
                      <a
                        href={inspectTarget.nid_front}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-teal-600 font-semibold hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" /> Open Full Image
                      </a>
                    </>
                  ) : (
                    <div className="h-32 rounded-lg bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-slate-400">
                      Not uploaded
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                  <div className="font-bold text-slate-800 dark:text-slate-200">
                    NID Card (Back)
                  </div>
                  {inspectTarget.nid_back ? (
                    <>
                      <img
                        src={inspectTarget.nid_back}
                        alt="NID Back"
                        className="w-full h-40 object-cover rounded-lg border border-slate-100 bg-slate-50"
                      />
                      <a
                        href={inspectTarget.nid_back}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-teal-600 font-semibold hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" /> Open Full Image
                      </a>
                    </>
                  ) : (
                    <div className="h-32 rounded-lg bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-slate-400">
                      Not uploaded
                    </div>
                  )}
                </div>
              </div>

              {/* Trade License Document */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-teal-600" />
                    <span className="font-bold text-slate-900 dark:text-white">
                      Trade License Document
                    </span>
                    {inspectTarget.trade_license_doc && (
                      <Badge className="bg-pink-50 text-pink-700 border-pink-200 text-[10px] font-bold">
                        {isPdfUrl(inspectTarget.trade_license_doc) ? "PDF DOCUMENT" : "IMAGE DOCUMENT"}
                      </Badge>
                    )}
                  </div>
                  {inspectTarget.trade_license_number && (
                    <span className="font-mono text-[11px] text-slate-500">
                      Lic #: {inspectTarget.trade_license_number}
                    </span>
                  )}
                </div>

                {!inspectTarget.trade_license_doc ? (
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 text-center text-slate-400">
                    No trade license document uploaded.
                  </div>
                ) : isPdfUrl(inspectTarget.trade_license_doc) ? (
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                      <div className="w-16 h-20 rounded-md border border-slate-200 bg-white flex flex-col items-center justify-center shrink-0 text-slate-400">
                        <FileText className="w-7 h-7 text-rose-500" />
                        <span className="text-[9px] font-bold mt-1">PDF</span>
                      </div>
                      <div className="space-y-2 flex-1">
                        <div className="font-bold text-slate-900 dark:text-white">
                          Trade License Document Scan
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Uploaded as an official PDF trade license document. View full document directly or download a copy.
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <a
                            href={`/api/bizpos/pdf-proxy?url=${encodeURIComponent(inspectTarget.trade_license_doc)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#0167D6] hover:bg-blue-700 !text-white text-[11px] font-semibold transition"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> View / Read Full PDF
                          </a>
                          <a
                            href={`/api/bizpos/pdf-proxy?url=${encodeURIComponent(inspectTarget.trade_license_doc)}&download=1`}
                            download
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-semibold transition"
                          >
                            <Download className="w-3.5 h-3.5" /> Download PDF
                          </a>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowEmbeddedPdf((v) => !v)}
                      className="text-[#0167D6] font-semibold text-[11px] hover:underline cursor-pointer"
                    >
                      {showEmbeddedPdf ? "Hide Embedded PDF Viewer" : "Open Embedded PDF Viewer"}
                    </button>

                    {showEmbeddedPdf && (
                      <iframe
                        src={`/api/bizpos/pdf-proxy?url=${encodeURIComponent(inspectTarget.trade_license_doc)}`}
                        title="Trade License PDF"
                        className="w-full h-80 rounded-lg border border-slate-200"
                      />
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <img
                      src={inspectTarget.trade_license_doc}
                      alt="Trade License"
                      className="max-h-60 mx-auto rounded-lg border border-slate-100 object-contain"
                    />
                    <a
                      href={inspectTarget.trade_license_doc}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-teal-600 font-semibold hover:underline"
                    >
                      <ExternalLink className="w-3 h-3" /> Open Full Image
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Generate / Set Password Modal */}
      {passwordTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Set Password · {passwordTarget.name}
              </h3>
              <button
                type="button"
                onClick={() => setPasswordTarget(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSetPassword} className="p-5 space-y-3 text-xs">
              <p className="text-slate-500">
                Hashes and updates both <code>businesses.password</code> and the tenant ADMIN user&apos;s password.
              </p>
              <div className="flex gap-2">
                <Input
                  value={customPassword}
                  onChange={(e) => setCustomPassword(e.target.value)}
                  placeholder="Enter password"
                  className="font-mono"
                  required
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
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPasswordTarget(null)}
                  className="cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submittingAction}
                  className="bg-[#0167D6] hover:bg-blue-700 !text-white cursor-pointer"
                >
                  {submittingAction ? "Saving..." : "Save Password"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Reject Registration · {rejectTarget.name}
              </h3>
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleReject} className="p-5 space-y-3 text-xs">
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
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setRejectTarget(null)}
                  className="cursor-pointer"
                >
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
