"use client";

import React from "react";
import { X, Eye, EyeOff, KeyRound, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ALL_RESTOBIZ_PERMISSIONS,
  RESTOBIZ_PERMISSION_GROUPS,
  type RestobizRoleItem,
  type RestobizStaffRecord,
  generateStrongPassword,
} from "./restobiz-staff-types";

const KNOWN_PERMISSION_KEYS = new Set(ALL_RESTOBIZ_PERMISSIONS.map((p) => p.key));

interface EditFormState {
  name: string;
  email: string;
  phone: string;
  department: string;
  role: string;
  newPassword: string;
}

interface RestobizStaffModalsProps {
  roles: RestobizRoleItem[];
  editTarget: RestobizStaffRecord | null;
  editForm: EditFormState;
  setEditForm: React.Dispatch<React.SetStateAction<EditFormState>>;
  showEditPassword: boolean;
  setShowEditPassword: React.Dispatch<React.SetStateAction<boolean>>;
  onCloseEdit: () => void;
  onSubmitEdit: (e: React.FormEvent) => void;

  permTarget: RestobizStaffRecord | null;
  isInheritedPerms: boolean;
  selectedPerms: string[];
  togglePerm: (key: string) => void;
  onToggleGroup: (keys: string[]) => void;
  onSelectAllPerms: () => void;
  onClearPerms: () => void;
  onResetToRoleDefault: () => void;
  onClosePerms: () => void;
  onSubmitPerms: (e: React.FormEvent) => void;

  saving: boolean;
}

export default function RestobizStaffModals({
  roles,
  editTarget,
  editForm,
  setEditForm,
  showEditPassword,
  setShowEditPassword,
  onCloseEdit,
  onSubmitEdit,
  permTarget,
  isInheritedPerms,
  selectedPerms,
  togglePerm,
  onToggleGroup,
  onSelectAllPerms,
  onClearPerms,
  onResetToRoleDefault,
  onClosePerms,
  onSubmitPerms,
  saving,
}: RestobizStaffModalsProps) {
  const customExtraKeys = selectedPerms.filter((key) => !KNOWN_PERMISSION_KEYS.has(key));
  const hasMatchedRole = permTarget ? roles.some((r) => r.name === permTarget.role) : false;

  return (
    <>
      {editTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Edit Staff · {editTarget.name}
              </h3>
              <button type="button" onClick={onCloseEdit} className="text-slate-500 hover:text-slate-800 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={onSubmitEdit} autoComplete="off" className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Full Name *</label>
                  <Input
                    name="edit_staff_name"
                    autoComplete="off"
                    value={editForm.name}
                    onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Email *</label>
                  <Input
                    type="email"
                    name="edit_staff_email"
                    autoComplete="off"
                    value={editForm.email}
                    onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Phone</label>
                  <Input
                    name="edit_staff_phone"
                    autoComplete="off"
                    value={editForm.phone}
                    onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Department</label>
                  <Input
                    name="edit_staff_department"
                    autoComplete="off"
                    value={editForm.department}
                    onChange={(e) => setEditForm((p) => ({ ...p, department: e.target.value }))}
                    placeholder="e.g. Operations"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold block mb-1">Role</label>
                <select
                  value={editForm.role}
                  onChange={(e) => setEditForm((p) => ({ ...p, role: e.target.value }))}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 text-xs"
                >
                  <option value="CUSTOM_STAFF">No Role — Custom Permissions (CUSTOM_STAFF)</option>
                  {roles.map((r) => (
                    <option key={r._id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                  {!roles.some((r) => r.name === editForm.role) &&
                    editForm.role &&
                    editForm.role !== "CUSTOM_STAFF" && (
                      <option value={editForm.role}>{editForm.role}</option>
                    )}
                </select>
              </div>
              <div>
                <label className="font-semibold block mb-1">Update Password (Optional)</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      type={showEditPassword ? "text" : "password"}
                      name="edit_staff_new_password"
                      autoComplete="new-password"
                      value={editForm.newPassword}
                      onChange={(e) => setEditForm((p) => ({ ...p, newPassword: e.target.value }))}
                      placeholder="Leave blank to keep current password"
                      className="pr-9 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowEditPassword((v) => !v)}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showEditPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setEditForm((p) => ({ ...p, newPassword: generateStrongPassword() }));
                      setShowEditPassword(true);
                    }}
                    className="cursor-pointer shrink-0"
                  >
                    <KeyRound className="w-3.5 h-3.5 mr-1" /> Generate
                  </Button>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={onCloseEdit} className="cursor-pointer">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-[#0167D6] hover:bg-blue-700 !text-white cursor-pointer"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {permTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-4xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Update Permissions · {permTarget.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Role: <span className="font-semibold text-slate-700 dark:text-slate-300">{permTarget.role || "STAFF"}</span>
                  {" · "}
                  <span className="font-semibold text-[#0167D6]">{selectedPerms.length}</span> permissions selected
                </p>
              </div>
              <button type="button" onClick={onClosePerms} className="text-slate-500 hover:text-slate-800 cursor-pointer p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={onSubmitPerms} className="flex flex-col flex-1 min-h-0">
              {isInheritedPerms && (
                <div className="mx-6 mt-4 p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-800 flex items-start gap-2">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#0167D6]" />
                  <div>
                    {permTarget.role === "SUPER_ADMIN" ? (
                      <>
                        This account uses the <strong>SUPER_ADMIN</strong> role, which grants full root access. Showing the role&apos;s default permissions below. Saving will store an explicit permission list on this user.
                      </>
                    ) : (
                      <>
                        This user has no custom overrides saved yet, so the default permissions from role <strong>{permTarget.role}</strong> are shown below. Saving will apply your custom selection.
                      </>
                    )}
                  </div>
                </div>
              )}

              <div className="px-6 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  {hasMatchedRole && (
                    <button
                      type="button"
                      onClick={onResetToRoleDefault}
                      className="text-slate-600 font-semibold hover:text-[#0167D6] hover:underline cursor-pointer"
                    >
                      Load {permTarget.role} Defaults
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={onSelectAllPerms} className="text-[#0167D6] font-semibold hover:underline cursor-pointer">
                    Select All
                  </button>
                  <button type="button" onClick={onClearPerms} className="text-slate-500 font-semibold hover:underline cursor-pointer">
                    Clear All
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">
                {RESTOBIZ_PERMISSION_GROUPS.map((group) => {
                  const groupKeys = group.items.map((i) => i.key);
                  const groupCount = groupKeys.filter((k) => selectedPerms.includes(k)).length;
                  const allChecked = groupCount === groupKeys.length;
                  return (
                    <div key={group.category} className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            {group.category}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-400">
                            ({groupCount}/{groupKeys.length})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleGroup(groupKeys)}
                          className="text-[11px] font-semibold text-[#0167D6] hover:underline cursor-pointer"
                        >
                          {allChecked ? "Clear Group" : "Select Group"}
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {group.items.map((item) => {
                          const checked = selectedPerms.includes(item.key);
                          return (
                            <label
                              key={item.key}
                              className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition ${
                                checked
                                  ? "bg-blue-50/70 border-[#0167D6]/40 text-slate-900"
                                  : "border-slate-200 hover:bg-slate-50 text-slate-700"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => togglePerm(item.key)}
                                className="mt-0.5 w-4 h-4 accent-[#0167D6] shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="font-semibold leading-snug">{item.label}</div>
                                <div className="text-[10px] font-mono text-slate-500 break-all">{item.key}</div>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {customExtraKeys.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Other / Custom Permissions
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {customExtraKeys.map((key) => (
                        <label
                          key={key}
                          className="flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer bg-blue-50/70 border-[#0167D6]/40 text-slate-900"
                        >
                          <input
                            type="checkbox"
                            checked
                            onChange={() => togglePerm(key)}
                            className="mt-0.5 w-4 h-4 accent-[#0167D6] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold leading-snug break-all">{key}</div>
                            <div className="text-[10px] font-mono text-slate-500">custom</div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 px-6 py-4 border-t border-slate-100 bg-slate-50/50">
                <Button type="button" variant="outline" onClick={onClosePerms} className="cursor-pointer">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-[#0167D6] hover:bg-blue-700 !text-white cursor-pointer"
                >
                  {saving ? "Saving..." : "Save Permissions"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
