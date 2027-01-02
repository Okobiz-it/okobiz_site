"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import {
  Users,
  UserPlus,
  Search,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/lib/utils/toast";
import { confirmAction } from "@/lib/utils/confirm";
import { paginateList } from "@/components/crm/crm-ui";
import BizPosStaffTable from "./BizPosStaffTable";
import BizPosStaffModals from "./BizPosStaffModals";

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
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  // Permissions Modal (View & Update)
  const [permTarget, setPermTarget] = useState<StaffRecord | null>(null);
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);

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

  const staffsQuery = useQuery({
    queryKey: queryKeys.bizpos.staffs(),
    queryFn: () => apiJson<{ success: boolean; data?: StaffRecord[] }>("/api/bizpos/staffs"),
  });

  const rolesQuery = useQuery({
    queryKey: queryKeys.bizpos.roles(),
    queryFn: () =>
      apiJson<{
        success: boolean;
        data?: { roles?: RoleItem[]; permissions?: PermissionItem[]; modules?: ModuleItem[] };
      }>("/api/bizpos/roles"),
  });

  const staffs = staffsQuery.data?.data ?? [];
  const roles = rolesQuery.data?.data?.roles ?? [];
  const permissions = rolesQuery.data?.data?.permissions ?? [];
  const modules = rolesQuery.data?.data?.modules ?? [];
  const loading = staffsQuery.isLoading || (staffsQuery.isFetching && !staffsQuery.data);
  const apiError = staffsQuery.error instanceof Error ? staffsQuery.error.message : null;

  const loadData = () => {
    void staffsQuery.refetch();
    void rolesQuery.refetch();
  };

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

  const savePermsMutation = useMutation({
    mutationFn: async () => {
      if (!permTarget) throw new Error("No staff selected");
      const permIds = selectedCodes
        .map((code) => permissions.find((p) => p.code === code)?.id)
        .filter((id): id is number => typeof id === "number");
      if (permIds.length === 0) throw new Error("Could not map selected modules to permission IDs");

      const roleJson = await apiJson<{ success: boolean; data?: { id?: number; role?: { id?: number } } }>(
        "/api/bizpos/roles",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: `${permTarget.name} (${Date.now().toString().slice(-4)})`,
            description: `Custom permissions for ${permTarget.email}`,
            permission_ids: permIds,
          }),
        }
      );
      const newRoleId = Number(roleJson.data?.id || roleJson.data?.role?.id);
      if (!newRoleId) throw new Error("Role created but role_id was missing");

      return apiJson("/api/bizpos/staffs", {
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
    },
    onSuccess: () => {
      if (permTarget) toast.success(`Permissions updated for ${permTarget.name}`);
      setPermTarget(null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.bizpos.staffs() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.bizpos.roles() });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to assign updated permissions");
    },
  });

  const saveEditMutation = useMutation({
    mutationFn: async () => {
      if (!editTarget) throw new Error("No staff selected");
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
      await apiJson("/api/bizpos/staffs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (editForm.is_active !== Boolean(editTarget.is_active)) {
        await apiJson("/api/bizpos/staffs", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: Number(editTarget.id),
            is_active: editForm.is_active,
          }),
        });
      }
    },
    onSuccess: () => {
      toast.success(
        editForm.password.trim()
          ? `Updated ${editForm.name.trim()} & password`
          : `Updated ${editForm.name.trim()}`
      );
      setEditTarget(null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.bizpos.staffs() });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to update staff");
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number | string; isActive: boolean }) =>
      apiJson("/api/bizpos/staffs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: Number(id), is_active: isActive }),
      }),
    onSuccess: (_data, { id, isActive }) => {
      const target = staffs.find((s) => s.id === id);
      if (isActive) {
        toast.success(`${target?.name || "Staff"} activated`);
      } else {
        toast.warning(`${target?.name || "Staff"} deactivated`);
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.bizpos.staffs() });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number | string) =>
      apiJson(`/api/bizpos/staffs?id=${encodeURIComponent(String(id))}`, { method: "DELETE" }),
    onSuccess: (_data, id) => {
      const target = staffs.find((s) => s.id === id);
      toast.warning(`Deleted ${target?.name || "staff"}`);
      void queryClient.invalidateQueries({ queryKey: queryKeys.bizpos.staffs() });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to delete staff");
    },
  });

  const savingPerms = savePermsMutation.isPending;
  const savingEdit = saveEditMutation.isPending;

  const handleSavePermissions = (e: React.FormEvent) => {
    e.preventDefault();
    if (!permTarget) return;
    if (selectedCodes.length === 0) {
      toast.error("Select at least one permission module");
      return;
    }
    savePermsMutation.mutate();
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

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    saveEditMutation.mutate();
  };

  const handleToggleActive = (staff: StaffRecord) => {
    toggleActiveMutation.mutate({ id: staff.id, isActive: !staff.is_active });
  };

  const handleDelete = async (staff: StaffRecord) => {
    const ok = await confirmAction({
      title: "Delete Staff Member",
      description: `Are you sure you want to permanently delete "${staff.name}" (${staff.email})? This action cannot be undone.`,
      confirmLabel: "Delete Staff",
      variant: "danger",
    });
    if (!ok) return;
    deleteMutation.mutate(staff.id);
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
      <BizPosStaffTable
        loading={loading}
        pageItems={pagination.pageItems}
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        startIndex={pagination.startIndex}
        endIndex={pagination.endIndex}
        onPageChange={setCurrentPage}
        onOpenPermissions={openPermissionsModal}
        onOpenEdit={openEditModal}
        onToggleActive={handleToggleActive}
        onDelete={handleDelete}
      />

      <BizPosStaffModals
        roles={roles}
        modules={modules}
        generateStrongPassword={generateStrongPassword}
        permTarget={permTarget}
        selectedCodes={selectedCodes}
        setSelectedCodes={setSelectedCodes}
        toggleModuleCode={toggleModuleCode}
        savingPerms={savingPerms}
        onClosePerm={() => setPermTarget(null)}
        onSavePermissions={handleSavePermissions}
        editTarget={editTarget}
        editForm={editForm}
        setEditForm={setEditForm}
        showEditPassword={showEditPassword}
        setShowEditPassword={setShowEditPassword}
        savingEdit={savingEdit}
        onCloseEdit={() => setEditTarget(null)}
        onSaveEdit={handleSaveEdit}
      />
    </div>
  );
}
