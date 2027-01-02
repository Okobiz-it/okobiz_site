"use client";

import React from "react";
import { ShieldCheck, Edit, Trash2, Phone, Mail, Ban, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CrmAvatar, CrmPagination } from "@/components/crm/crm-ui";

export interface BizPosStaffRow {
  id: number | string;
  name: string;
  email: string;
  phone?: string | null;
  role_id: number;
  is_active: boolean;
  created_at?: string;
  role?: {
    id: number;
    name: string;
    description?: string | null;
    permissions?: Array<{
      role_id: number;
      permission_id: number;
      permission: { id: number; name: string; code: string; module?: string };
    }>;
  } | null;
  modules?: string[];
}

interface BizPosStaffTableProps {
  loading: boolean;
  pageItems: BizPosStaffRow[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  onPageChange: (page: number) => void;
  onOpenPermissions: (staff: BizPosStaffRow) => void;
  onOpenEdit: (staff: BizPosStaffRow) => void;
  onToggleActive: (staff: BizPosStaffRow) => void;
  onDelete: (staff: BizPosStaffRow) => void;
}

export default function BizPosStaffTable({
  loading,
  pageItems,
  currentPage,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  onPageChange,
  onOpenPermissions,
  onOpenEdit,
  onToggleActive,
  onDelete,
}: BizPosStaffTableProps) {
  return (
    <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50/90 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            <tr>
              <th className="py-3 px-4">Staff Member</th>
              <th className="py-3 px-3">Assigned Role</th>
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
                  Loading staff members...
                </td>
              </tr>
            ) : pageItems.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-500">
                  No staff members found.
                </td>
              </tr>
            ) : (
              pageItems.map((staff) => {
                const perms = staff.role?.permissions || [];
                const previewPerms = perms.slice(0, 3);
                const remaining = perms.length - previewPerms.length;

                return (
                  <tr
                    key={String(staff.id)}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <CrmAvatar name={staff.name} size="md" tone="blue" />
                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white">
                            {staff.name}
                          </div>
                          <div className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2.5 flex-wrap mt-0.5">
                            <span className="inline-flex items-center gap-1">
                              <Mail className="w-3.5 h-3.5" /> {staff.email}
                            </span>
                            {staff.phone && (
                              <span className="inline-flex items-center gap-1 font-mono">
                                <Phone className="w-3.5 h-3.5" /> {staff.phone}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="text-[13px] font-semibold text-slate-900 dark:text-white">
                        {staff.role?.name || `Role #${staff.role_id}`}
                      </div>
                      {staff.role?.description && (
                        <div className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1 max-w-[200px] mt-0.5">
                          {staff.role.description}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="flex flex-wrap items-center gap-1 max-w-[260px]">
                        {previewPerms.map((rp) => (
                          <Badge
                            key={rp.permission_id}
                            className="bg-blue-50 text-[#0167D6] border-blue-200 text-[10px] font-semibold"
                          >
                            {rp.permission.name}
                          </Badge>
                        ))}
                        {remaining > 0 && (
                          <button
                            type="button"
                            onClick={() => onOpenPermissions(staff)}
                            className="text-[10px] font-bold text-[#0167D6] hover:underline cursor-pointer px-1"
                          >
                            +{remaining} more
                          </button>
                        )}
                        {perms.length === 0 && (
                          <span className="text-slate-500 text-[11px]">No permissions</span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <Badge
                        className={`text-[10px] font-bold ${
                          staff.is_active
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {staff.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </td>

                    <td className="py-3.5 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {staff.created_at ? new Date(staff.created_at).toLocaleDateString() : "—"}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => onOpenPermissions(staff)}
                          className="h-8 px-3 rounded-lg text-xs font-semibold bg-blue-50/70 border-blue-200 text-[#0167D6] hover:bg-blue-100 shadow-2xs cursor-pointer"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 mr-1.5" /> Permissions
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => onOpenEdit(staff)}
                          className="h-8 px-3 rounded-lg text-xs font-semibold bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 shadow-2xs cursor-pointer"
                        >
                          <Edit className="w-3.5 h-3.5 mr-1.5" /> Edit
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => onToggleActive(staff)}
                          className={`h-8 px-2.5 rounded-lg text-xs font-semibold shadow-2xs cursor-pointer ${
                            staff.is_active
                              ? "bg-red-50/70 border-red-200 text-red-600 hover:bg-red-100"
                              : "bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100"
                          }`}
                          title={staff.is_active ? "Deactivate Staff" : "Activate Staff"}
                        >
                          {staff.is_active ? (
                            <Ban className="w-3.5 h-3.5" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => onDelete(staff)}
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
