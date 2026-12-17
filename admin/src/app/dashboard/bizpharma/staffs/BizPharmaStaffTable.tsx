"use client";

import React from "react";
import {
  ShieldCheck,
  Edit,
  Trash2,
  Phone,
  Mail,
  CheckCircle2,
  Ban,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CrmAvatar, CrmPagination } from "@/components/crm/crm-ui";
import type { PlatformRoleItem, StaffRecord } from "./bizpharma-staff-types";

interface BizPharmaStaffTableProps {
  loading: boolean;
  pageStaffs: StaffRecord[];
  roles: PlatformRoleItem[];
  permLabelMap: Map<string, string>;
  getEffectivePermissions: (s: StaffRecord, roles: PlatformRoleItem[]) => string[];
  actionLoading: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  onPageChange: (page: number) => void;
  onOpenPermModal: (s: StaffRecord) => void;
  onOpenEditModal: (s: StaffRecord) => void;
  onToggleActive: (s: StaffRecord) => void;
  onDeleteTarget: (s: StaffRecord) => void;
}

export default function BizPharmaStaffTable({
  loading,
  pageStaffs,
  roles,
  permLabelMap,
  getEffectivePermissions,
  actionLoading,
  currentPage,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  onPageChange,
  onOpenPermModal,
  onOpenEditModal,
  onToggleActive,
  onDeleteTarget,
}: BizPharmaStaffTableProps) {
  return (
    <Card className="border-slate-200 shadow-sm bg-white overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-600">
              <th className="py-3.5 px-5">Staff Member</th>
              <th className="py-3.5 px-4">Role / Assignment</th>
              <th className="py-3.5 px-4">Permissions</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Created</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-16 text-center text-slate-500 text-sm">
                  <div className="inline-flex items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin text-[#0167D6]" />
                    Loading BizPharma staff members...
                  </div>
                </td>
              </tr>
            ) : pageStaffs.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-14 text-center text-slate-500 text-sm">
                  No BizPharma staff members match your filters.
                </td>
              </tr>
            ) : (
              pageStaffs.map((s) => {
                const perms = getEffectivePermissions(s, roles);
                const roleLabel =
                  s.customRoleName ||
                  s.customRole?.name ||
                  s.role ||
                  (s.isCustomPermissions ? "Custom Permissions" : "Unassigned");

                return (
                  <tr key={s.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3.5">
                        <CrmAvatar name={s.name} size="md" />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">{s.name}</p>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5 text-xs text-slate-600">
                            <span className="inline-flex items-center gap-1">
                              <Mail className="w-3.5 h-3.5 text-slate-400" />
                              {s.email}
                            </span>
                            {s.phone && (
                              <span className="inline-flex items-center gap-1">
                                <Phone className="w-3.5 h-3.5 text-slate-400" />
                                {s.phone}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <p className="text-sm font-semibold text-slate-900">{roleLabel}</p>
                      {s.username && <p className="text-xs text-slate-500 mt-0.5">@{s.username}</p>}
                    </td>

                    <td className="py-4 px-4">
                      {perms.length === 0 ? (
                        <span className="text-xs text-slate-400">No modules</span>
                      ) : (
                        <div className="flex flex-wrap items-center gap-1.5 max-w-xs">
                          {perms.slice(0, 3).map((p) => (
                            <Badge
                              key={p}
                              className="bg-blue-50 text-[#0167D6] border border-blue-200 text-[10px] font-semibold"
                            >
                              {permLabelMap.get(p) || p}
                            </Badge>
                          ))}
                          {perms.length > 3 && (
                            <Badge className="bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-semibold">
                              +{perms.length - 3} more
                            </Badge>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      {s.isActive ? (
                        <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[11px]">
                          ACTIVE
                        </Badge>
                      ) : (
                        <Badge className="bg-slate-100 text-slate-600 border border-slate-300 font-bold text-[11px]">
                          INACTIVE
                        </Badge>
                      )}
                    </td>

                    <td className="py-4 px-4 text-xs text-slate-600 whitespace-nowrap">
                      {s.createdAt ? new Date(s.createdAt).toLocaleDateString() : "—"}
                    </td>

                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onOpenPermModal(s)}
                          className="h-9 px-3.5 text-xs font-semibold border-blue-200 bg-blue-50/70 text-[#0167D6] hover:bg-blue-100 gap-1.5"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          Permissions
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onOpenEditModal(s)}
                          className="h-9 px-3.5 text-xs font-semibold border-slate-300 text-slate-800 hover:bg-slate-100 gap-1.5"
                        >
                          <Edit className="w-4 h-4" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onToggleActive(s)}
                          disabled={actionLoading}
                          title={s.isActive ? "Deactivate staff" : "Activate staff"}
                          className={`h-9 w-9 p-0 cursor-pointer ${
                            s.isActive
                              ? "bg-red-50/70 border-red-200 text-red-600 hover:bg-red-100"
                              : "bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100"
                          }`}
                        >
                          {s.isActive ? (
                            <Ban className="w-4 h-4" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4" />
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onDeleteTarget(s)}
                          title="Delete staff"
                          className="h-9 w-9 p-0 border-red-200 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="px-5 py-3 border-t border-slate-200 bg-slate-50/50">
        <CrmPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          startIndex={startIndex}
          endIndex={endIndex}
          onPageChange={onPageChange}
          itemLabel="staff members"
        />
      </div>
    </Card>
  );
}
