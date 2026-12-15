"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserPlus,
  Search,
  RefreshCw,
  ShieldCheck,
  Edit,
  Trash2,
  X,
  Phone,
  Mail,
  AlertCircle,
  CheckCircle2,
  Ban,
  Eye,
  EyeOff,
  CheckSquare,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/lib/toast";
import { CrmAvatar, CrmPagination, paginateList } from "@/components/crm/crm-ui";

interface PermissionItem {
  id: number;
  name: string;
  code: string;
  module?: string;
}

interface ModuleItem {
  id: string;
  code: string;
  name: string;
  description: string;
  href: string;
}

interface StaffPermissionEntry {
  role_id: number;
  permission_id: number;
  permission: PermissionItem;
}

interface RoleItem {
  id: number;
  name: string;
  description?: string | null;
}

interface StaffRecord {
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
    permissions?: StaffPermissionEntry[];
  } | null;
  modules?: string[];
}

function generateStrongPassword(length = 12): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$!";
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

export default function BizPosStaffListPage() {
  const [staffs, setStaffs] = useState<StaffRecord[]>([]);
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [permissions, setPermissions] = useState<PermissionItem[]>([]);
  const [modules, setModules] = useState<ModuleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  // Permissions Modal (View & Update)
  const [permTarget, setPermTarget] = useState<StaffRecord | null>(null);
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);
  const [savingPerms, setSavingPerms] = useState(false);

  // Edit Staff Modal (includes optional password update)
  const [editTarget, setEditTarget] = useState<StaffRecord | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    role_id: "",
    password: "",
    is_active: true,
  });
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const [sRes, rRes] = await Promise.all([
        fetch("/api/bizpos/staffs"),
        fetch("/api/bizpos/roles"),
      ]);
      const [sJson, rJson] = await Promise.all([sRes.json(), rRes.json()]);

      if (!sRes.ok || !sJson.success) {
        setApiError(sJson.message || "Failed to load staff list");
        setStaffs([]);
      } else {
        setStaffs(Array.isArray(sJson.data) ? sJson.data : []);
      }

      if (rRes.ok && rJson.success && rJson.data) {
        setRoles(Array.isArray(rJson.data.roles) ? rJson.data.roles : []);
        setPermissions(Array.isArray(rJson.data.permissions) ? rJson.data.permissions : []);
        setModules(Array.isArray(rJson.data.modules) ? rJson.data.modules : []);
      }
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staffs.filter((s) => {
      if (roleFilter !== "ALL" && String(s.role_id) !== roleFilter) return false;
      if (statusFilter === "ACTIVE" && !s.is_active) return false;
      if (statusFilter === "INACTIVE" && s.is_active) return false;
      if (q) {
        const hay = `${s.name} ${s.email} ${s.phone || ""} ${s.role?.name || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [staffs, search, roleFilter, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, roleFilter, statusFilter]);

  const pagination = useMemo(() => paginateList(filtered, currentPage, 20), [filtered, currentPage]);

  const openPermissionsModal = (staff: StaffRecord) => {
    const currentCodes =
      staff.modules && staff.modules.length > 0
        ? staff.modules
        : (staff.role?.permissions || []).map((rp) => rp.permission.code);
    setSelectedCodes(currentCodes);
    setPermTarget(staff);
  };

  const toggleModuleCode = (code: string) => {
    setSelectedCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleSavePermissions = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!permTarget) return;
    if (selectedCodes.length === 0) {
      toast.error("Select at least one permission module");
      return;
    }

    const permIds = selectedCodes
      .map((code) => permissions.find((p) => p.code === code)?.id)
      .filter((id): id is number => typeof id === "number");

    if (permIds.length === 0) {
      toast.error("Could not map selected modules to permission IDs");
      return;
    }

    setSavingPerms(true);
    try {
      const roleRes = await fetch("/api/bizpos/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${permTarget.name} (${Date.now().toString().slice(-4)})`,
          description: `Custom permissions for ${permTarget.email}`,
          permission_ids: permIds,
        }),
      });
      const roleJson = await roleRes.json();
      if (!roleRes.ok || !roleJson.success) {
        toast.error(roleJson.message || "Failed to create updated permission role");
        return;
      }

      const newRoleId = Number(roleJson.data?.id || roleJson.data?.role?.id);
      if (!newRoleId) {
        toast.error("Role created but role_id was missing");
        return;
      }

      const putRes = await fetch("/api/bizpos/staffs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: Number(permTarget.id),
          name: permTarget.name,
          email: permTarget.email,
          phone: permTarget.phone || "",
          role_id: newRoleId,
          custom_modules: selectedCodes,
        }),
      });
      const putJson = await putRes.json();
      if (putRes.ok && putJson.success) {
        toast.success(`Permissions updated for ${permTarget.name}`);
        setPermTarget(null);
        loadData();
      } else {
        toast.error(putJson.message || "Failed to assign updated permissions");
      }
    } finally {
      setSavingPerms(false);
    }
  };

  const openEditModal = (staff: StaffRecord) => {
    setEditTarget(staff);
    setEditForm({
      name: staff.name,
      phone: staff.phone || "",
      role_id: String(staff.role_id || ""),
      password: "",
      is_active: Boolean(staff.is_active),
    });
    setShowEditPassword(false);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setSavingEdit(true);
    try {
      const payload: Record<string, unknown> = {
        id: Number(editTarget.id),
        name: editForm.name.trim(),
        email: editTarget.email,
        phone: editForm.phone.trim(),
        role_id: Number(editForm.role_id),
        custom_modules: editTarget.modules || [],
      };
      if (editForm.password.trim()) {
        payload.password = editForm.password.trim();
      }
      const res = await fetch("/api/bizpos/staffs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        if (editForm.is_active !== Boolean(editTarget.is_active)) {
          await fetch("/api/bizpos/staffs", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: Number(editTarget.id),
              is_active: editForm.is_active,
            }),
          });
        }
        toast.success(
          editForm.password.trim()
            ? `Updated ${editForm.name.trim()} & password`
            : `Updated ${editForm.name.trim()}`
        );
        setEditTarget(null);
        loadData();
      } else {
        toast.error(json.message || "Failed to update staff");
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleActive = async (staff: StaffRecord) => {
    const nextActive = !staff.is_active;
    const res = await fetch("/api/bizpos/staffs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: Number(staff.id), is_active: nextActive }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast.success(`${staff.name} marked ${nextActive ? "Active" : "Inactive"}`);
      loadData();
    } else {
      toast.error(json.message || "Failed to update status");
    }
  };

  const handleDelete = async (staff: StaffRecord) => {
    if (!window.confirm(`Delete staff member "${staff.name}" (${staff.email})?`)) return;
    const res = await fetch(`/api/bizpos/staffs?id=${encodeURIComponent(String(staff.id))}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast.success(`Deleted ${staff.name}`);
      loadData();
    } else {
      toast.error(json.message || "Failed to delete staff");
    }
  };

  const activeCount = useMemo(() => staffs.filter((s) => s.is_active).length, [staffs]);

  return (
    <div className="space-y-5 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 shadow-2xs">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0167D6] border border-blue-200 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              BizPos Staff List
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              View platform staff members, update permissions &amp; passwords, manage roles, and toggle account status.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            className="h-9 text-xs cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
          </Button>
          <Link href="/dashboard/bizpos/staffs/create">
            <Button className="bg-[#0167D6] hover:bg-blue-700 !text-white text-xs font-semibold h-9 px-4 cursor-pointer">
              <UserPlus className="w-3.5 h-3.5 mr-1.5" /> Create Staff
            </Button>
          </Link>
        </div>
      </div>

      {apiError && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">BizPos Backend Connection Notice</div>
            <div className="mt-0.5">{apiError}</div>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Total Staff
              </div>
              <div className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                {staffs.length}
              </div>
            </div>
            <Users className="w-5 h-5 text-[#0167D6]" />
          </CardContent>
        </Card>
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Active Accounts
              </div>
              <div className="text-xl font-bold font-mono text-emerald-600 mt-0.5">
                {activeCount}
              </div>
            </div>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </CardContent>
        </Card>
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Platform Roles
              </div>
              <div className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                {roles.length}
              </div>
            </div>
            <ShieldCheck className="w-5 h-5 text-[#0167D6]" />
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs p-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone, role..."
              className="pl-9 h-9 text-xs"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 text-xs"
          >
            <option value="ALL">All Roles</option>
            {roles.map((r) => (
              <option key={r.id} value={String(r.id)}>
                {r.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 text-xs"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active Only</option>
            <option value="INACTIVE">Inactive Only</option>
          </select>
        </div>
      </Card>

      {/* Table */}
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
              ) : pagination.pageItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No staff members found.
                  </td>
                </tr>
              ) : (
                pagination.pageItems.map((staff) => {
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
                              onClick={() => openPermissionsModal(staff)}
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
                        {staff.created_at
                          ? new Date(staff.created_at).toLocaleDateString()
                          : "—"}
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => openPermissionsModal(staff)}
                            className="h-8 px-3 rounded-lg text-xs font-semibold bg-blue-50/70 border-blue-200 text-[#0167D6] hover:bg-blue-100 shadow-2xs cursor-pointer"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 mr-1.5" /> Permissions
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => openEditModal(staff)}
                            className="h-8 px-3 rounded-lg text-xs font-semibold bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 shadow-2xs cursor-pointer"
                          >
                            <Edit className="w-3.5 h-3.5 mr-1.5" /> Edit
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggleActive(staff)}
                            className={`h-8 px-2.5 rounded-lg text-xs font-semibold shadow-2xs cursor-pointer ${
                              staff.is_active
                                ? "bg-amber-50/50 border-amber-200 text-amber-700 hover:bg-amber-100"
                                : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                            }`}
                            title={staff.is_active ? "Deactivate Account" : "Activate Account"}
                          >
                            <Ban className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => handleDelete(staff)}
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
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          startIndex={pagination.startIndex}
          endIndex={pagination.endIndex}
          itemLabel="staff members"
          onPageChange={setCurrentPage}
        />
      </Card>

      {/* Update Permissions Modal */}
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
                onClick={() => setPermTarget(null)}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePermissions} className="flex flex-col flex-1 min-h-0">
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
                          <div className="font-bold text-slate-900 dark:text-white">
                            {m.name}
                          </div>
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
                  onClick={() => setPermTarget(null)}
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

      {/* Edit Staff Modal (with optional Password update) */}
      {editTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Edit Staff · {editTarget.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-5 space-y-3 text-xs">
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
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditTarget(null)}
                  className="cursor-pointer"
                >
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
    </div>
  );
}
