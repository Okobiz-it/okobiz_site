"use client";

import React from "react";
import {
  ShieldCheck,
  Trash2,
  X,
  Eye,
  EyeOff,
  CheckSquare,
  Loader2,
  KeyRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type {
  AvailablePermissionItem,
  EditStaffFormState,
  PlatformRoleItem,
  StaffRecord,
} from "./bizpharma-staff-types";

interface BizPharmaStaffModalsProps {
  roles: PlatformRoleItem[];
  availablePermissions: AvailablePermissionItem[];
  groupedPermissions: Array<[string, AvailablePermissionItem[]]>;
  actionLoading: boolean;
  generateStrongPassword: () => string;

  editStaff: StaffRecord | null;
  editForm: EditStaffFormState;
  setEditForm: React.Dispatch<React.SetStateAction<EditStaffFormState>>;
  showEditPassword: boolean;
  setShowEditPassword: React.Dispatch<React.SetStateAction<boolean>>;
  onCloseEdit: () => void;
  onSaveEdit: (e: React.FormEvent) => void;

  permStaff: StaffRecord | null;
  permAccessMode: "custom" | "role";
  setPermAccessMode: React.Dispatch<React.SetStateAction<"custom" | "role">>;
  permSelectedRoleId: string;
  setPermSelectedRoleId: React.Dispatch<React.SetStateAction<string>>;
  permSelectedIds: string[];
  setPermSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  onTogglePermId: (id: string) => void;
  onClosePerm: () => void;
  onSavePermissions: () => void;

  deleteTarget: StaffRecord | null;
  onCloseDelete: () => void;
  onConfirmDelete: () => void;
}

export default function BizPharmaStaffModals({
  roles,
  availablePermissions,
  groupedPermissions,
  actionLoading,
  generateStrongPassword,
  editStaff,
  editForm,
  setEditForm,
  showEditPassword,
  setShowEditPassword,
  onCloseEdit,
  onSaveEdit,
  permStaff,
  permAccessMode,
  setPermAccessMode,
  permSelectedRoleId,
  setPermSelectedRoleId,
  permSelectedIds,
  setPermSelectedIds,
  onTogglePermId,
  onClosePerm,
  onSavePermissions,
  deleteTarget,
  onCloseDelete,
  onConfirmDelete,
}: BizPharmaStaffModalsProps) {
  return (
    <>
      {editStaff && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="text-base font-bold text-slate-900">Edit Staff Account</h3>
                <p className="text-xs text-slate-600 mt-0.5">{editStaff.email}</p>
              </div>
              <button
                type="button"
                onClick={onCloseEdit}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={onSaveEdit} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Full Name</label>
                <Input
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  className="h-10 bg-white text-slate-900 border-slate-300"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Email</label>
                  <Input
                    required
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                    className="h-10 bg-white text-slate-900 border-slate-300"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Phone</label>
                  <Input
                    value={editForm.phone}
                    onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                    className="h-10 bg-white text-slate-900 border-slate-300"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Designation / Role Label
                  </label>
                  <Input
                    value={editForm.roleTitle}
                    onChange={(e) => setEditForm((f) => ({ ...f, roleTitle: e.target.value }))}
                    placeholder="e.g. Support Lead"
                    className="h-10 bg-white text-slate-900 border-slate-300"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Platform Role</label>
                  <select
                    value={editForm.role_id}
                    onChange={(e) => setEditForm((f) => ({ ...f, role_id: e.target.value }))}
                    className="w-full h-10 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900"
                  >
                    <option value="">Custom / None</option>
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  New Password{" "}
                  <span className="text-slate-400 font-normal">
                    (Leave blank to keep current password)
                  </span>
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Input
                      type={showEditPassword ? "text" : "password"}
                      value={editForm.newPassword}
                      onChange={(e) => setEditForm((f) => ({ ...f, newPassword: e.target.value }))}
                      placeholder="Optional new password (min 6 chars)"
                      className="h-10 pr-10 bg-white text-slate-900 border-slate-300"
                    />
                    <button
                      type="button"
                      onClick={() => setShowEditPassword((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                    >
                      {showEditPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setEditForm((f) => ({ ...f, newPassword: generateStrongPassword() }));
                      setShowEditPassword(true);
                    }}
                    className="h-10 border-slate-300 text-slate-700 gap-1.5"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    Generate
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCloseEdit}
                  className="border-slate-300 text-slate-700"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={actionLoading}
                  className="bg-[#0167D6] hover:bg-[#0155B5] !text-white gap-1.5"
                >
                  {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {permStaff && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#0167D6]" />
                  Manage Permissions — {permStaff.name}
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">{permStaff.email}</p>
              </div>
              <button
                type="button"
                onClick={onClosePerm}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto min-h-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setPermAccessMode("custom")}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                      permAccessMode === "custom"
                        ? "bg-white text-[#0167D6] shadow-sm border border-slate-200"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Custom Permissions
                  </button>
                  <button
                    type="button"
                    onClick={() => setPermAccessMode("role")}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                      permAccessMode === "role"
                        ? "bg-white text-[#0167D6] shadow-sm border border-slate-200"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Platform Role
                  </button>
                </div>

                {permAccessMode === "custom" && (
                  <div className="flex items-center gap-3 text-xs font-semibold">
                    <span className="text-slate-600">
                      {permSelectedIds.length} / {availablePermissions.length} selected
                    </span>
                    <button
                      type="button"
                      onClick={() => setPermSelectedIds(availablePermissions.map((p) => p.id))}
                      className="text-[#0167D6] hover:underline"
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      onClick={() => setPermSelectedIds([])}
                      className="text-slate-600 hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>

              {permAccessMode === "custom" ? (
                <div className="space-y-4">
                  {groupedPermissions.map(([category, perms]) => (
                    <div key={category} className="space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {category}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {perms.map((perm) => {
                          const checked = permSelectedIds.includes(perm.id);
                          return (
                            <label
                              key={perm.id}
                              className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer transition-all ${
                                checked
                                  ? "bg-blue-50/70 border-[#0167D6]"
                                  : "bg-white border-slate-200 hover:border-slate-300"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => onTogglePermId(perm.id)}
                                className="mt-0.5 h-4 w-4 accent-[#0167D6]"
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900">{perm.name}</div>
                                <div className="text-[11px] text-slate-600 line-clamp-2">
                                  {perm.description}
                                </div>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-700 block">
                    Assigned Platform Role
                  </label>
                  <select
                    value={permSelectedRoleId}
                    onChange={(e) => setPermSelectedRoleId(e.target.value)}
                    className="w-full h-10 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900"
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} {r.description ? `— ${r.description}` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2.5 shrink-0">
              <Button
                type="button"
                variant="outline"
                onClick={onClosePerm}
                className="border-slate-300 text-slate-700"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={onSavePermissions}
                disabled={actionLoading}
                className="bg-[#0167D6] hover:bg-[#0155B5] !text-white gap-1.5"
              >
                {actionLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckSquare className="w-4 h-4" />
                )}
                Update Permissions
              </Button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-red-50 text-red-600 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Delete BizPharma Staff?</h3>
                <p className="text-xs text-slate-600 mt-1">
                  Are you sure you want to permanently remove{" "}
                  <strong className="text-slate-900">{deleteTarget.name}</strong> ({deleteTarget.email})?
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button
                variant="outline"
                onClick={onCloseDelete}
                className="border-slate-300 text-slate-700"
              >
                Cancel
              </Button>
              <Button
                onClick={onConfirmDelete}
                disabled={actionLoading}
                className="bg-red-600 hover:bg-red-700 !text-white gap-1.5"
              >
                {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                Delete Staff
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
