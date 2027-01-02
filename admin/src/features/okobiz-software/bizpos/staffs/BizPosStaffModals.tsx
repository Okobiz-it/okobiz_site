"use client";

import React from "react";
import { ShieldCheck, X, Eye, EyeOff, CheckSquare, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { BizPosStaffRow } from "./BizPosStaffTable";

interface RoleItem {
  id: number;
  name: string;
  description?: string | null;
}

interface ModuleItem {
  id: string;
  code: string;
  name: string;
  description: string;
  href: string;
}

interface EditFormState {
  name: string;
  phone: string;
  role_id: string;
  password: string;
  is_active: boolean;
}

interface BizPosStaffModalsProps {
  roles: RoleItem[];
  modules: ModuleItem[];
  generateStrongPassword: () => string;

  permTarget: BizPosStaffRow | null;
  selectedCodes: string[];
  setSelectedCodes: React.Dispatch<React.SetStateAction<string[]>>;
  toggleModuleCode: (code: string) => void;
  savingPerms: boolean;
  onClosePerm: () => void;
  onSavePermissions: (e: React.FormEvent) => void;

  editTarget: BizPosStaffRow | null;
  editForm: EditFormState;
  setEditForm: React.Dispatch<React.SetStateAction<EditFormState>>;
  showEditPassword: boolean;
  setShowEditPassword: React.Dispatch<React.SetStateAction<boolean>>;
  savingEdit: boolean;
  onCloseEdit: () => void;
  onSaveEdit: (e: React.FormEvent) => void;
}

export default function BizPosStaffModals({
  roles,
  modules,
  generateStrongPassword,
  permTarget,
  selectedCodes,
  setSelectedCodes,
  toggleModuleCode,
  savingPerms,
  onClosePerm,
  onSavePermissions,
  editTarget,
  editForm,
  setEditForm,
  showEditPassword,
  setShowEditPassword,
  savingEdit,
  onCloseEdit,
  onSaveEdit,
}: BizPosStaffModalsProps) {
  return (
    <>
      {permTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#0167D6]" />
                  Manage Permissions · {permTarget.name}
                </h3>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Current Role: {permTarget.role?.name || `Role #${permTarget.role_id}`}
                </p>
              </div>
              <button
                type="button"
                onClick={onClosePerm}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={onSavePermissions} className="flex flex-col flex-1 min-h-0">
              <div className="p-5 space-y-3 overflow-y-auto flex-1 min-h-0 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
                    <CheckSquare className="w-4 h-4 text-[#0167D6]" />
                    <span>Sidebar Module Access</span>
                    <Badge className="bg-blue-50 text-[#0167D6] border-blue-200 text-[10px] font-bold">
                      {selectedCodes.length} / {modules.length}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setSelectedCodes(modules.map((m) => m.code))}
                      className="text-[#0167D6] hover:underline cursor-pointer"
                    >
                      Select All
                    </button>
                    <span className="text-slate-300">•</span>
                    <button
                      type="button"
                      onClick={() => setSelectedCodes([])}
                      className="text-slate-600 hover:underline cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {modules.map((m) => {
                    const checked = selectedCodes.includes(m.code);
                    return (
                      <label
                        key={m.code}
                        className={`flex items-start gap-2.5 p-3 rounded-xl border transition cursor-pointer ${
                          checked
                            ? "border-[#0167D6] bg-blue-50/50 dark:bg-blue-950/20"
                            : "border-slate-200 dark:border-slate-800 hover:border-slate-300 bg-white dark:bg-slate-950"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleModuleCode(m.code)}
                          className="mt-0.5 w-4 h-4 accent-[#0167D6]"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 dark:text-white">{m.name}</div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2">
                            {m.description}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClosePerm}
                  className="cursor-pointer text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={savingPerms}
                  className="bg-[#0167D6] hover:bg-blue-700 !text-white text-xs font-semibold cursor-pointer"
                >
                  {savingPerms ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> Saving...
                    </>
                  ) : (
                    "Save Permissions"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Edit Staff · {editTarget.name}
              </h3>
              <button
                type="button"
                onClick={onCloseEdit}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={onSaveEdit} className="p-5 space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Full Name</label>
                <Input
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Phone</label>
                <Input
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Platform Role</label>
                <select
                  value={editForm.role_id}
                  onChange={(e) => setEditForm({ ...editForm, role_id: e.target.value })}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 bg-white dark:bg-slate-950"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={String(r.id)}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold block mb-1">
                  New Password <span className="text-slate-500 font-normal">(Leave blank to keep current)</span>
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      type={showEditPassword ? "text" : "password"}
                      value={editForm.password}
                      onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                      placeholder="Enter new password..."
                      className="pr-9 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowEditPassword((v) => !v)}
                      className="absolute right-2.5 top-2.5 text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      {showEditPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setEditForm({ ...editForm, password: generateStrongPassword() });
                      setShowEditPassword(true);
                    }}
                    className="cursor-pointer shrink-0"
                  >
                    Generate
                  </Button>
                </div>
              </div>
              <label className="flex items-center gap-2 font-semibold pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editForm.is_active}
                  onChange={(e) => setEditForm({ ...editForm, is_active: e.target.checked })}
                />
                Account Active
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={onCloseEdit} className="cursor-pointer">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={savingEdit}
                  className="bg-[#0167D6] hover:bg-blue-700 !text-white cursor-pointer"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
