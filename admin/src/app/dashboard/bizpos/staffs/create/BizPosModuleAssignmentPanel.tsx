"use client";

import React from "react";
import { ShieldCheck, CheckSquare, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface BizPosRoleItem {
  id: number;
  name: string;
  description?: string | null;
  permissions?: Array<{
    role_id: number;
    permission_id: number;
    permission: { id: number; name: string; code: string; module: string };
  }>;
}

export interface BizPosModuleItem {
  id: string;
  code: string;
  name: string;
  description: string;
  href: string;
}

interface BizPosModuleAssignmentPanelProps {
  loadingMeta: boolean;
  accessMode: "custom" | "role";
  onAccessModeChange: (mode: "custom" | "role") => void;
  modules: BizPosModuleItem[];
  selectedModuleCodes: string[];
  onToggleModule: (code: string) => void;
  onSelectAllModules: () => void;
  onClearAllModules: () => void;
  roles: BizPosRoleItem[];
  selectedRoleId: string;
  onSelectedRoleIdChange: (id: string) => void;
}

export default function BizPosModuleAssignmentPanel({
  loadingMeta,
  accessMode,
  onAccessModeChange,
  modules,
  selectedModuleCodes,
  onToggleModule,
  onSelectAllModules,
  onClearAllModules,
  roles,
  selectedRoleId,
  onSelectedRoleIdChange,
}: BizPosModuleAssignmentPanelProps) {
  const selectedRoleObj = roles.find((r) => String(r.id) === selectedRoleId) || null;

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h2 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0167D6]" />
            Assign Role or Custom Permissions
          </h2>
          <p className="text-[11px] text-slate-600 dark:text-slate-400">
            Choose an existing Platform Role or tick individual sidebar module permissions.
          </p>
        </div>
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-0.5 self-start">
          <button
            type="button"
            onClick={() => onAccessModeChange("custom")}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition ${
              accessMode === "custom"
                ? "bg-[#0167D6] !text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Custom Permissions
          </button>
          <button
            type="button"
            onClick={() => onAccessModeChange("role")}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition ${
              accessMode === "role"
                ? "bg-[#0167D6] !text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Platform Role
          </button>
        </div>
      </div>

      {loadingMeta ? (
        <div className="py-8 text-center text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading roles and permissions...
        </div>
      ) : accessMode === "custom" ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
              <CheckSquare className="w-4 h-4 text-[#0167D6]" />
              <span>Permission Assignment (Sidebar Menu Access)</span>
              <Badge className="bg-blue-50 text-[#0167D6] border-blue-200 text-[10px] font-bold">
                {selectedModuleCodes.length} / {modules.length}
              </Badge>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-semibold">
              <button type="button" onClick={onSelectAllModules} className="text-[#0167D6] hover:underline cursor-pointer">
                Select All
              </button>
              <span className="text-slate-300">•</span>
              <button type="button" onClick={onClearAllModules} className="text-slate-600 hover:underline cursor-pointer">
                Clear All
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {modules.map((m) => {
              const checked = selectedModuleCodes.includes(m.code);
              return (
                <label
                  key={m.code}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border transition cursor-pointer ${
                    checked
                      ? "border-[#0167D6] bg-blue-50/50 dark:bg-blue-950/20"
                      : "border-slate-200 dark:border-slate-800 hover:border-slate-300 bg-white dark:bg-slate-950"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleModule(m.code)}
                    className="mt-0.5 w-4 h-4 accent-[#0167D6]"
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span>{m.name}</span>
                      <span className="font-mono text-[10px] text-slate-500 font-normal">{m.code}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">
                      {m.description}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Select Platform Role
            </label>
            <select
              value={selectedRoleId}
              onChange={(e) => onSelectedRoleIdChange(e.target.value)}
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-xs font-medium"
            >
              <option value="">-- Select a Platform Role --</option>
              {roles.map((r) => (
                <option key={r.id} value={String(r.id)}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          {selectedRoleObj && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="font-bold text-slate-900 dark:text-white">{selectedRoleObj.name}</div>
              {selectedRoleObj.description && (
                <p className="text-[11px] text-slate-600 dark:text-slate-400">{selectedRoleObj.description}</p>
              )}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(selectedRoleObj.permissions || []).map((p) => (
                  <Badge key={p.permission_id} className="bg-blue-50 text-[#0167D6] border-blue-200 text-[10px]">
                    {p.permission.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
