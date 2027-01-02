"use client";

import React from "react";
import { ShieldCheck, CheckSquare, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  ALL_RESTOBIZ_PERMISSIONS,
  RESTOBIZ_PERMISSION_GROUPS,
  RESTOBIZ_PERMISSION_LABEL_MAP,
  type RestobizRoleItem,
} from "../restobiz-staff-types";

interface RestobizPermissionPanelProps {
  loadingMeta: boolean;
  accessMode: "custom" | "role";
  onAccessModeChange: (mode: "custom" | "role") => void;
  roles: RestobizRoleItem[];
  selectedRole: string;
  onSelectedRoleChange: (roleName: string) => void;
  selectedPermissions: string[];
  onTogglePermission: (key: string) => void;
  onToggleGroup: (keys: string[]) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
}

export default function RestobizPermissionPanel({
  loadingMeta,
  accessMode,
  onAccessModeChange,
  roles,
  selectedRole,
  onSelectedRoleChange,
  selectedPermissions,
  onTogglePermission,
  onToggleGroup,
  onSelectAll,
  onClearAll,
}: RestobizPermissionPanelProps) {
  const selectedRoleObj = roles.find((r) => r.name === selectedRole) || null;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0167D6]" />
            Assign Permissions or Platform Role
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Select granular Restobiz permissions directly (saved as CUSTOM_STAFF) or bind a predefined Platform Role.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-1 self-start shrink-0">
          <button
            type="button"
            onClick={() => onAccessModeChange("custom")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              accessMode === "custom"
                ? "bg-white dark:bg-slate-900 text-[#0167D6] shadow-xs border border-slate-200 dark:border-slate-700"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Custom Permissions
          </button>
          <button
            type="button"
            onClick={() => onAccessModeChange("role")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              accessMode === "role"
                ? "bg-white dark:bg-slate-900 text-[#0167D6] shadow-xs border border-slate-200 dark:border-slate-700"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Platform Role
          </button>
        </div>
      </div>

      {loadingMeta ? (
        <div className="p-8 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 flex items-center justify-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <Loader2 className="w-4 h-4 animate-spin text-[#0167D6]" />
          Loading Restobiz roles and permissions...
        </div>
      ) : accessMode === "custom" ? (
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 bg-slate-50/70 dark:bg-slate-950/50 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-[#0167D6]" />
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                Granular Permission Assignment
              </span>
              <Badge className="bg-blue-50 text-[#0167D6] border border-blue-200 font-bold text-[11px]">
                {selectedPermissions.length} / {ALL_RESTOBIZ_PERMISSIONS.length}
              </Badge>
            </div>
            <div className="flex items-center gap-2.5 text-xs font-semibold">
              <button
                type="button"
                onClick={onSelectAll}
                className="text-[#0167D6] hover:underline cursor-pointer"
              >
                Select All
              </button>
              <span className="text-slate-300">•</span>
              <button
                type="button"
                onClick={onClearAll}
                className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:underline cursor-pointer"
              >
                Clear All
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {RESTOBIZ_PERMISSION_GROUPS.map((group) => {
              const groupKeys = group.items.map((i) => i.key);
              const groupSelectedCount = groupKeys.filter((k) => selectedPermissions.includes(k)).length;
              const allGroupSelected = groupSelectedCount === groupKeys.length;
              return (
                <div key={group.category} className="space-y-2">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                        {group.category}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400">
                        ({groupSelectedCount}/{groupKeys.length})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleGroup(groupKeys)}
                      className="text-[11px] font-semibold text-[#0167D6] hover:underline cursor-pointer"
                    >
                      {allGroupSelected ? "Clear Group" : "Select Group"}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {group.items.map((item) => {
                      const checked = selectedPermissions.includes(item.key);
                      return (
                        <label
                          key={item.key}
                          className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-all ${
                            checked
                              ? "bg-blue-50/70 dark:bg-blue-950/30 border-[#0167D6] shadow-xs"
                              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => onTogglePermission(item.key)}
                            className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#0167D6] shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {item.label}
                              </span>
                              <code className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-1.5 py-0.5 rounded shrink-0">
                                {item.key}
                              </code>
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">
                              {item.description}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 bg-slate-50/70 dark:bg-slate-950/50 space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Select Platform Role <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedRole}
              onChange={(e) => onSelectedRoleChange(e.target.value)}
              className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0167D6]/20 focus:border-[#0167D6]"
            >
              <option value="">-- Select a Platform Role --</option>
              {roles.map((r) => (
                <option key={r._id} value={r.name}>
                  {r.name} {r.description ? `— ${r.description}` : ""}
                </option>
              ))}
            </select>
          </div>

          {selectedRoleObj && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {selectedRoleObj.name}
                  </div>
                  {selectedRoleObj.description && (
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      {selectedRoleObj.description}
                    </p>
                  )}
                </div>
                <Badge className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-[11px] font-semibold shrink-0">
                  {(selectedRoleObj.permissions || []).length} permissions
                </Badge>
              </div>
              {(selectedRoleObj.permissions || []).length === 0 ? (
                <p className="text-xs text-slate-500">No default permissions defined for this role.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(selectedRoleObj.permissions || []).map((permKey) => (
                    <Badge
                      key={permKey}
                      className="bg-blue-50 text-[#0167D6] border border-blue-200 text-[11px] font-semibold"
                    >
                      {RESTOBIZ_PERMISSION_LABEL_MAP.get(permKey) || permKey}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
