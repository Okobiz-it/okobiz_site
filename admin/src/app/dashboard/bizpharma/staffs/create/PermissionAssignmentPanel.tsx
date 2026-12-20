"use client";

import React from "react";
import { ShieldCheck, CheckSquare, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface BizPharmaRoleItem {
  id: string;
  name: string;
  description?: string | null;
  permissions: string[];
  isSystem?: boolean;
  isActive?: boolean;
  userCount?: number;
}

export interface BizPharmaAvailablePermission {
  id: string;
  name: string;
  category: string;
  description: string;
}

interface PermissionAssignmentPanelProps {
  loadingMeta: boolean;
  accessMode: "custom" | "role";
  onAccessModeChange: (mode: "custom" | "role") => void;
  roles: BizPharmaRoleItem[];
  selectedRoleId: string;
  onSelectedRoleIdChange: (id: string) => void;
  availablePermissions: BizPharmaAvailablePermission[];
  groupedPermissions: Array<[string, BizPharmaAvailablePermission[]]>;
  selectedPermissions: string[];
  onTogglePermission: (id: string) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
  permLabelMap: Map<string, string>;
}

export default function PermissionAssignmentPanel({
  loadingMeta,
  accessMode,
  onAccessModeChange,
  roles,
  selectedRoleId,
  onSelectedRoleIdChange,
  availablePermissions,
  groupedPermissions,
  selectedPermissions,
  onTogglePermission,
  onSelectAll,
  onClearAll,
  permLabelMap,
}: PermissionAssignmentPanelProps) {
  const selectedRoleObj = roles.find((r) => r.id === selectedRoleId) || null;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0167D6]" />
            Assign Permissions or Platform Role
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Select granular BizPharma permissions directly or bind a predefined Platform Role.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => onAccessModeChange("custom")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              accessMode === "custom"
                ? "bg-white text-[#0167D6] shadow-sm border border-slate-200"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Custom Permissions
          </button>
          <button
            type="button"
            onClick={() => onAccessModeChange("role")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              accessMode === "role"
                ? "bg-white text-[#0167D6] shadow-sm border border-slate-200"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Platform Role
          </button>
        </div>
      </div>

      {loadingMeta ? (
        <div className="p-8 border border-slate-200 rounded-xl bg-slate-50 flex items-center justify-center gap-2 text-sm text-slate-600">
          <Loader2 className="w-4 h-4 animate-spin text-[#0167D6]" />
          Loading BizPharma permissions and roles...
        </div>
      ) : accessMode === "custom" ? (
        <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/70 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-[#0167D6]" />
              <span className="text-sm font-bold text-slate-900">
                Granular Permission Assignment
              </span>
              <Badge className="bg-blue-50 text-[#0167D6] border border-blue-200 font-bold text-xs">
                {selectedPermissions.length} / {availablePermissions.length}
              </Badge>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <button type="button" onClick={onSelectAll} className="text-[#0167D6] hover:underline">
                Select All
              </button>
              <span className="text-slate-300">•</span>
              <button
                type="button"
                onClick={onClearAll}
                className="text-slate-600 hover:text-slate-900 hover:underline"
              >
                Clear All
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {groupedPermissions.map(([category, perms]) => (
              <div key={category} className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 px-1">
                  {category}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {perms.map((perm) => {
                    const checked = selectedPermissions.includes(perm.id);
                    return (
                      <label
                        key={perm.id}
                        className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-all ${
                          checked
                            ? "bg-blue-50/70 border-[#0167D6] shadow-xs"
                            : "bg-white border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onTogglePermission(perm.id)}
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#0167D6]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-slate-900">{perm.name}</span>
                            <code className="text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                              {perm.id}
                            </code>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{perm.description}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/70 space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Select Platform Role <span className="text-red-500">*</span>
            </label>
            {roles.length === 0 ? (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
                No Platform Roles found in BizPharma yet. Switch to <strong>Custom Permissions</strong> above to assign module permissions directly.
              </div>
            ) : (
              <select
                value={selectedRoleId}
                onChange={(e) => onSelectedRoleIdChange(e.target.value)}
                className="w-full h-10 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0167D6]/20 focus:border-[#0167D6]"
              >
                <option value="">-- Select a Platform Role --</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} {r.description ? `— ${r.description}` : ""}
                  </option>
                ))}
              </select>
            )}
          </div>

          {selectedRoleObj && (
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Included Role Permissions
                </span>
                <Badge className="bg-slate-100 text-slate-800 text-[11px] font-semibold">
                  {(selectedRoleObj.permissions || []).length} permissions
                </Badge>
              </div>
              {(selectedRoleObj.permissions || []).length === 0 ? (
                <p className="text-xs text-slate-500">No permissions assigned to this role yet.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {(selectedRoleObj.permissions || []).map((permId) => (
                    <Badge
                      key={permId}
                      className="bg-blue-50 text-[#0167D6] border border-blue-200 text-[11px] font-semibold"
                    >
                      {permLabelMap.get(permId) || permId}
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
