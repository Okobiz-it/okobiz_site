"use client";

import React from "react";
import { ShieldCheck, Edit, Trash2, Phone, Mail, Ban, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CrmAvatar, CrmPagination } from "@/components/crm/crm-ui";
import {
  RESTOBIZ_PERMISSION_LABEL_MAP,
  getEffectiveRestobizPermissions,
  type RestobizRoleItem,
  type RestobizStaffRecord,
} from "./restobiz-staff-types";

interface RestobizStaffTableProps {
  loading: boolean;
  items: RestobizStaffRecord[];
  roles: RestobizRoleItem[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  actionLoading: boolean;
  onPageChange: (page: number) => void;
  onOpenPermissions: (s: RestobizStaffRecord) => void;
  onOpenEdit: (s: RestobizStaffRecord) => void;
  onToggleActive: (s: RestobizStaffRecord) => void;
  onDelete: (s: RestobizStaffRecord) => void;
}

export default function RestobizStaffTable({
  loading,
  items,
  roles,
  currentPage,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  actionLoading,
  onPageChange,
  onOpenPermissions,
  onOpenEdit,
  onToggleActive,
  onDelete,
}: RestobizStaffTableProps) {
  return (
    <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50/90 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-600">
            <tr>
              <th className="py-3 px-4">Staff Member</th>
              <th className="py-3 px-3">Role &amp; Department</th>
              <th className="py-3 px-3">Permissions</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3">Created</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-500">
                  Loading Restobiz staff members...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-500">
                  No staff members matched your filters.
                </td>
              </tr>
            ) : (
              items.map((s) => {
                const sid = s._id || s.id || "";
                const { permissions: perms, isInherited } = getEffectiveRestobizPermissions(s, roles);
                const preview = perms.slice(0, 3);
                const remaining = perms.length - preview.length;
                const isProtectedSuperAdmin = s.role === "SUPER_ADMIN" && s.isActive;

                return (
                  <tr key={sid} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <CrmAvatar name={s.name || "Staff"} size="md" tone="blue" />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 dark:text-white text-[13px] truncate">
                            {s.name}
                          </div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-2 flex-wrap">
                            <span className="inline-flex items-center gap-1">
                              <Mail className="w-3 h-3 text-slate-400" /> {s.email}
                            </span>
                            {s.phone && (
                              <span className="inline-flex items-center gap-1 font-mono">
                                <Phone className="w-3 h-3 text-slate-400" /> {s.phone}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {s.role === "CUSTOM_STAFF" ? "Custom Permissions" : s.role || "STAFF"}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {s.department || "Operations"}
                        {s.role === "CUSTOM_STAFF" && (
                          <span className="ml-1.5 text-[10px] font-mono text-[#0167D6]">CUSTOM_STAFF</span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="flex flex-wrap items-center gap-1 max-w-[280px]">
                        {preview.map((p) => (
                          <Badge key={p} className="bg-blue-50 text-[#0167D6] border-blue-200 text-[10px] font-semibold">
                            {RESTOBIZ_PERMISSION_LABEL_MAP.get(p) || p}
                          </Badge>
                        ))}
                        {remaining > 0 && (
                          <button
                            type="button"
                            onClick={() => onOpenPermissions(s)}
                            className="text-[10px] font-bold text-[#0167D6] hover:underline cursor-pointer px-1"
                          >
                            +{remaining} more
                          </button>
                        )}
                        {perms.length > 0 && isInherited && (
                          <span className="text-[10px] text-slate-400 font-medium w-full">
                            Role default ({s.role})
                          </span>
                        )}
                        {perms.length === 0 && (
                          <span className="text-[11px] text-slate-500">
                            {s.role === "SUPER_ADMIN" ? "Full Root Access" : "No permissions assigned"}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <Badge
                        className={`text-[10px] font-bold ${
                          s.isActive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {s.isActive ? "ACTIVE" : "INACTIVE"}
                      </Badge>
                    </td>

                    <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                      {s.createdAt ? new Date(s.createdAt).toLocaleDateString() : "—"}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => onOpenPermissions(s)}
                          className="h-8 px-3 rounded-lg text-xs font-semibold bg-blue-50/70 border-blue-200 text-[#0167D6] hover:bg-blue-100 shadow-2xs cursor-pointer"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 mr-1.5" /> Permissions
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => onOpenEdit(s)}
                          className="h-8 px-3 rounded-lg text-xs font-semibold bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 shadow-2xs cursor-pointer"
                        >
                          <Edit className="w-3.5 h-3.5 mr-1.5" /> Edit
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={actionLoading || isProtectedSuperAdmin}
                          onClick={() => onToggleActive(s)}
                          className={`h-8 px-2.5 rounded-lg text-xs font-semibold shadow-2xs ${
                            isProtectedSuperAdmin
                              ? "opacity-40 cursor-not-allowed border-slate-200 text-slate-400"
                              : s.isActive
                              ? "cursor-pointer bg-red-50/70 border-red-200 text-red-600 hover:bg-red-100"
                              : "cursor-pointer bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100"
                          }`}
                          title={
                            isProtectedSuperAdmin
                              ? "SUPER_ADMIN accounts cannot be deactivated"
                              : s.isActive
                              ? "Deactivate Staff"
                              : "Activate Staff"
                          }
                        >
                          {s.isActive ? (
                            <Ban className="w-3.5 h-3.5" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={actionLoading}
                          onClick={() => onDelete(s)}
                          className="h-8 px-2.5 rounded-lg text-xs font-semibold bg-red-50/70 border-red-200 text-red-600 hover:bg-red-100 shadow-2xs cursor-pointer"
                          title="Delete Staff"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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
      <CrmPagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        itemLabel="staff members"
        onPageChange={onPageChange}
      />
    </Card>
  );
}
