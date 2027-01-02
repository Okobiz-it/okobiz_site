"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { Users, UserPlus, Search, RefreshCw, ShieldCheck, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/lib/utils/toast";
import { confirmAction } from "@/lib/utils/confirm";
import { paginateList } from "@/components/crm/crm-ui";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import {
  ALL_RESTOBIZ_PERMISSIONS,
  getEffectiveRestobizPermissions,
  type RestobizRoleItem,
  type RestobizStaffRecord,
} from "./restobiz-staff-types";
import RestobizStaffTable from "./RestobizStaffTable";
import RestobizStaffModals from "./RestobizStaffModals";

export default function RestobizStaffListPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [page, setPage] = useState(1);

  const [editTarget, setEditTarget] = useState<RestobizStaffRecord | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    phone: "",
    department: "",
    role: "",
    newPassword: "",
  });
  const [showEditPassword, setShowEditPassword] = useState(false);

  const [permTarget, setPermTarget] = useState<RestobizStaffRecord | null>(null);
  const [isInheritedPerms, setIsInheritedPerms] = useState(false);
  const [selectedPerms, setSelectedPerms] = useState<string[]>([]);

  const staffsQuery = useQuery({
    queryKey: queryKeys.restobiz.staffs(),
    queryFn: () => apiJson<{ success: boolean; data?: RestobizStaffRecord[] }>("/api/restobiz/staff"),
  });

  const rolesQuery = useQuery({
    queryKey: queryKeys.restobiz.roles(),
    queryFn: () => apiJson<{ success: boolean; data?: RestobizRoleItem[] }>("/api/restobiz/roles"),
  });

  const staffs = Array.isArray(staffsQuery.data?.data) ? staffsQuery.data.data : [];
  const roles = Array.isArray(rolesQuery.data?.data) ? rolesQuery.data.data : [];
  const loading = staffsQuery.isLoading || (staffsQuery.isFetching && !staffsQuery.data);
  const apiError = staffsQuery.error instanceof Error ? staffsQuery.error.message : null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staffs.filter((s) => {
      if (statusFilter === "ACTIVE" && !s.isActive) return false;
      if (statusFilter === "INACTIVE" && s.isActive) return false;
      if (roleFilter !== "ALL" && s.role !== roleFilter) return false;
      if (q) {
        const hay = `${s.name} ${s.email} ${s.phone || ""} ${s.role || ""} ${s.department || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [staffs, search, roleFilter, statusFilter]);

  useEffect(() => {
    setPage(1);
  }, [search, roleFilter, statusFilter]);

  const pagination = useMemo(() => paginateList(filtered, page, 20), [filtered, page]);
  const activeCount = useMemo(() => staffs.filter((s) => s.isActive).length, [staffs]);

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      apiJson(`/api/restobiz/staff/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.restobiz.staffs() });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (id: string) =>
      apiJson<{ success: boolean; message?: string }>(
        `/api/restobiz/staff/${encodeURIComponent(id)}/toggle`,
        { method: "PATCH" }
      ),
    onSuccess: (json, id) => {
      const target = staffs.find((s) => (s._id || s.id) === id);
      if (target?.isActive) {
        toast.warning(json.message || `${target.name} deactivated`);
      } else {
        toast.success(json.message || `${target?.name || "Staff"} activated`);
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.restobiz.staffs() });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to toggle status");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiJson(`/api/restobiz/staff/${encodeURIComponent(id)}`, { method: "DELETE" }),
    onSuccess: (_data, id) => {
      const target = staffs.find((s) => (s._id || s.id) === id);
      toast.warning(`Deleted staff member ${target?.name || ""}`.trim());
      void queryClient.invalidateQueries({ queryKey: queryKeys.restobiz.staffs() });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to delete staff");
    },
  });

  const saving = updateMutation.isPending;
  const actionLoading = updateMutation.isPending || toggleMutation.isPending || deleteMutation.isPending;

  const handleSubmitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    if (editForm.newPassword && editForm.newPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    const sid = editTarget._id || editTarget.id || "";
    const payload: Record<string, unknown> = {
      name: editForm.name.trim(),
      email: editForm.email.trim(),
      phone: editForm.phone.trim(),
      department: editForm.department.trim(),
      role: editForm.role || "CUSTOM_STAFF",
    };
    if (editForm.newPassword.trim()) payload.password = editForm.newPassword;

    try {
      await updateMutation.mutateAsync({ id: sid, payload });
      toast.success(
        editForm.newPassword.trim()
          ? `Updated profile and password for ${editForm.name.trim()}`
          : `Updated staff member ${editForm.name.trim()}`
      );
      setEditTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update staff");
    }
  };

  const handleSubmitPerms = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!permTarget) return;
    if (permTarget.role === "CUSTOM_STAFF" && selectedPerms.length === 0) {
      toast.error("Custom staff must have at least 1 permission assigned.");
      return;
    }
    const sid = permTarget._id || permTarget.id || "";
    try {
      await updateMutation.mutateAsync({ id: sid, payload: { permissions: selectedPerms } });
      toast.success(`Permissions updated for ${permTarget.name}`);
      setPermTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update permissions");
    }
  };

  const handleDelete = async (s: RestobizStaffRecord) => {
    const ok = await confirmAction({
      title: "Delete Staff Member",
      description: `Are you sure you want to permanently delete "${s.name}" (${s.email})? This action cannot be undone.`,
      confirmLabel: "Delete Staff",
      variant: "danger",
    });
    if (!ok) return;
    deleteMutation.mutate(s._id || s.id || "");
  };

  return (
    <div className="space-y-5 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 shadow-2xs">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0167D6] border border-blue-200 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              Restobiz Staff List
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              View platform staff members, update permissions &amp; passwords, and toggle account status.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void staffsQuery.refetch();
              void rolesQuery.refetch();
            }}
            className="h-9 text-xs cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
          </Button>
          <Link href="/dashboard/restobiz/staffs/create">
            <Button size="sm" className="h-9 text-xs bg-[#0167D6] hover:bg-blue-700 !text-white cursor-pointer">
              <UserPlus className="w-3.5 h-3.5 mr-1.5" /> Create Staff
            </Button>
          </Link>
        </div>
      </div>

      {apiError && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Restobiz Backend Connection Notice</div>
            <div className="mt-0.5">{apiError}</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Total Staff</p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{staffs.length}</h3>
            </div>
            <Users className="w-6 h-6 text-[#0167D6]" />
          </CardContent>
        </Card>
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Active Accounts</p>
              <h3 className="text-2xl font-bold text-emerald-600 mt-1">{activeCount}</h3>
            </div>
            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
          </CardContent>
        </Card>
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Platform Roles</p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{roles.length}</h3>
            </div>
            <ShieldCheck className="w-6 h-6 text-[#0167D6]" />
          </CardContent>
        </Card>
      </div>

      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone, role, department..."
              className="pl-9 h-9 text-xs bg-white dark:bg-slate-950"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 text-xs font-medium"
          >
            <option value="ALL">All Roles</option>
            <option value="CUSTOM_STAFF">CUSTOM_STAFF</option>
            {roles.map((r) => (
              <option key={r._id} value={r.name}>
                {r.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "ALL" | "ACTIVE" | "INACTIVE")}
            className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 text-xs font-medium"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </Card>

      <RestobizStaffTable
        loading={loading}
        items={pagination.pageItems}
        roles={roles}
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        startIndex={pagination.startIndex}
        endIndex={pagination.endIndex}
        actionLoading={actionLoading}
        onPageChange={setPage}
        onOpenPermissions={(s) => {
          const resolved = getEffectiveRestobizPermissions(s, roles);
          setPermTarget(s);
          setIsInheritedPerms(resolved.isInherited);
          setSelectedPerms(resolved.permissions);
        }}
        onOpenEdit={(s) => {
          setEditTarget(s);
          setEditForm({
            name: s.name || "",
            email: s.email || "",
            phone: s.phone || "",
            department: s.department || "",
            role: s.role || "",
            newPassword: "",
          });
          setShowEditPassword(false);
        }}
        onToggleActive={(s) => toggleMutation.mutate(s._id || s.id || "")}
        onDelete={handleDelete}
      />

      <RestobizStaffModals
        roles={roles}
        editTarget={editTarget}
        editForm={editForm}
        setEditForm={setEditForm}
        showEditPassword={showEditPassword}
        setShowEditPassword={setShowEditPassword}
        onCloseEdit={() => setEditTarget(null)}
        onSubmitEdit={handleSubmitEdit}
        permTarget={permTarget}
        isInheritedPerms={isInheritedPerms}
        selectedPerms={selectedPerms}
        togglePerm={(key) => {
          setIsInheritedPerms(false);
          setSelectedPerms((prev) =>
            prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]
          );
        }}
        onToggleGroup={(keys) => {
          setIsInheritedPerms(false);
          setSelectedPerms((prev) => {
            const allSelected = keys.every((k) => prev.includes(k));
            return allSelected
              ? prev.filter((k) => !keys.includes(k))
              : Array.from(new Set([...prev, ...keys]));
          });
        }}
        onSelectAllPerms={() => {
          setIsInheritedPerms(false);
          setSelectedPerms(ALL_RESTOBIZ_PERMISSIONS.map((p) => p.key));
        }}
        onClearPerms={() => {
          setIsInheritedPerms(false);
          setSelectedPerms([]);
        }}
        onResetToRoleDefault={() => {
          if (!permTarget) return;
          const matchedRole = roles.find((r) => r.name === permTarget.role);
          setSelectedPerms(matchedRole?.permissions ? [...matchedRole.permissions] : []);
          setIsInheritedPerms(true);
        }}
        onClosePerms={() => setPermTarget(null)}
        onSubmitPerms={handleSubmitPerms}
        saving={saving}
      />
    </div>
  );
}
