"use client";

import React from "react";
import { X, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FunnelStageCode } from "@/types/crm";

interface CrmCustomerModalsProps {
  showCreate: boolean;
  setShowCreate: (v: boolean) => void;
  nextCode: string;
  loggedUser: { name?: string };
  form: {
    full_name: string;
    address: string;
    city: string;
    phone: string;
    email: string;
    lead_stage: FunnelStageCode;
    requirements: string;
  };
  setForm: React.Dispatch<React.SetStateAction<any>>;
  MODAL_LEAD_STAGES: Array<{ code: FunnelStageCode; label: string }>;
  creating: boolean;
  handleCreate: (e: React.FormEvent) => void;

  showCsvModal: boolean;
  setShowCsvModal: (v: boolean) => void;
  handleDownloadDummyCsv: () => void;
  handleCsvFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  csvRows: any[];
  importingCsv: boolean;
  handleCsvImportSubmit: () => void;
}

export function CrmCustomerModals({
  showCreate,
  setShowCreate,
  nextCode,
  loggedUser,
  form,
  setForm,
  MODAL_LEAD_STAGES,
  creating,
  handleCreate,
  showCsvModal,
  setShowCsvModal,
  handleDownloadDummyCsv,
  handleCsvFileSelect,
  csvRows,
  importingCsv,
  handleCsvImportSubmit,
}: CrmCustomerModalsProps) {
  return (
    <>
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Add Customer Profile</h2>
                <p className="text-[11px] text-slate-500">
                  <span className="font-mono text-[#0167D6] font-semibold">{nextCode}</span> · Auto-assigned to{" "}
                  <strong>{loggedUser.name || "Logged-in Salesperson"}</strong>
                </p>
              </div>
              <button onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="font-semibold block mb-1">Full Name *</label>
                  <Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="e.g. Tariqul Islam" required />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-semibold block mb-1">Address</label>
                  <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="House, Road, Area" />
                </div>
                <div>
                  <label className="font-semibold block mb-1">City</label>
                  <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Dhaka" />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Phone Number *</label>
                  <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="017XXXXXXXX" required />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Email</label>
                  <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="client@example.com" />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Lead Stage</label>
                  <select
                    value={form.lead_stage}
                    onChange={(e) => setForm({ ...form, lead_stage: e.target.value as FunnelStageCode })}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 bg-white dark:bg-slate-950"
                  >
                    {MODAL_LEAD_STAGES.map((st) => (
                      <option key={st.code} value={st.code}>{st.label}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="font-semibold block mb-1">Project / Requirements <span className="text-slate-400 font-normal">(Optional)</span></label>
                  <textarea
                    rows={2}
                    value={form.requirements}
                    onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                    placeholder="Project name or software requirements..."
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 bg-white dark:bg-slate-950"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
                <Button type="submit" disabled={creating} className="bg-[#0167D6] text-white">
                  {creating ? "Checking & Saving..." : "Save Profile"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import with CSV Modal */}
      {showCsvModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Import Customers with CSV</h2>
                <p className="text-[11px] text-slate-500">Columns: Full Name, Address, City, Phone Number, Email, Lead Stage</p>
              </div>
              <button onClick={() => setShowCsvModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-bold text-slate-800 dark:text-slate-200">1. Download Dummy CSV Template</p>
                <p className="text-[11px] text-slate-500">Paste your customer rows into this template before uploading</p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={handleDownloadDummyCsv} className="h-8 text-xs shrink-0 cursor-pointer">
                <Download className="w-3.5 h-3.5 mr-1.5 text-[#0167D6]" /> Dummy CSV
              </Button>
            </div>

            <div className="space-y-2 text-xs">
              <label className="font-semibold block">2. Upload Filled CSV File</label>
              <Input type="file" accept=".csv,text/csv" onChange={handleCsvFileSelect} className="cursor-pointer" />
              {csvRows.length > 0 && (
                <p className="text-emerald-600 font-semibold">
                  Ready to import {csvRows.length} row(s). Duplicates will be automatically skipped.
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button type="button" variant="outline" onClick={() => setShowCsvModal(false)}>Cancel</Button>
              <Button
                type="button"
                disabled={csvRows.length === 0 || importingCsv}
                onClick={handleCsvImportSubmit}
                className="bg-[#0167D6] text-white"
              >
                {importingCsv ? "Importing..." : `Import ${csvRows.length || ""} Customers`}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
