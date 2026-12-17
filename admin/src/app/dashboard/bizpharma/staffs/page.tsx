"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserPlus,
  Search,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/lib/toast";
import { paginateList } from "@/components/crm/crm-ui";
import type {
  AvailablePermissionItem,
  EditStaffFormState,
  PlatformRoleItem,
  StaffRecord,
} from "./bizpharma-staff-types";
import BizPharmaStaffKpisAndFilters from "./BizPharmaStaffKpisAndFilters";
import BizPharmaStaffTable from "./BizPharmaStaffTable";
import BizPharmaStaffModals from "./BizPharmaStaffModals";

function generateStrongPassword(length = 12): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$!";
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

function getEffectivePermissions(
  staff: StaffRecord,
  roles: PlatformRoleItem[]
): string[] {
  if (Array.isArray(staff.permissions) && staff.permissions.length > 0) {
    return staff.permissions;
  }
  if (Array.isArray(staff.customModules) && staff.customModules.length > 0) {
    return staff.customModules;
  }
  const roleId = staff.customRoleId || staff.role_id || staff.customRole?.id;
  if (roleId) {
    const matched = roles.find((r) => r.id === roleId);
    if (matched && Array.isArray(matched.permissions)) return matched.permissions;
  }
  return [];
}

export default function BizPharmaStaffListPage() {
  const [staffs, setStaffs] = useState<StaffRecord[]>([]);
  const [roles, setRoles] = useState<PlatformRoleItem[]>([]);
  const [availablePermissions, setAvailablePermissions] = useState<AvailablePermissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [page, setPage] = useState(1);

  const [editStaff, setEditStaff] = useState<StaffRecord | null>(null);
  const [editForm, setEditForm] = useState<EditStaffFormState>({
    name: "",
    email: "",
    phone: "",
    roleTitle: "",
    role_id: "",
    newPassword: "",
  });
  const [showEditPassword, setShowEditPassword] = useState(false);

  const [permStaff, setPermStaff] = useState<StaffRecord | null>(null);
  const [permAccessMode, setPermAccessMode] = useState<"custom" | "role">("custom");
  const [permSelectedRoleId, setPermSelectedRoleId] = useState("");
  const [permSelectedIds, setPermSelectedIds] = useState<string[]>([]);

  const [deleteTarget, setDeleteTarget] = useState<StaffRecord | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const [staffRes, metaRes] = await Promise.all([
        fetch("/api/bizpharma/staff"),
        fetch("/api/bizpharma/staff/permissions"),
      ]);
      const staffJson = await staffRes.json();
      const metaJson = await metaRes.json();

      if (!staffRes.ok || !staffJson.success) {
        setApiError(staffJson.message || "Failed to load BizPharma staff list");
      } else {
        setStaffs(Array.isArray(staffJson.data) ? staffJson.data : []);
      }

      if (metaRes.ok && metaJson.success && metaJson.data) {
        setRoles(Array.isArray(metaJson.data.roles) ? metaJson.data.roles : []);
        setAvailablePermissions(
          Array.isArray(metaJson.data.availablePermissions)
            ? metaJson.data.availablePermissions
            : []
        );
      }
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const permLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    availablePermissions.forEach((p) => map.set(p.id, p.name));
    return map;
  }, [availablePermissions]);

  const groupedPermissions = useMemo(() => {
    const groups = new Map<string, AvailablePermissionItem[]>();
    availablePermissions.forEach((perm) => {
      const cat = perm.category || "General";
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat)!.push(perm);
    });
    return Array.from(groups.entries());
  }, [availablePermissions]);

  const filteredStaffs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staffs.filter((s) => {
      if (statusFilter === "ACTIVE" && !s.isActive) return false;
      if (statusFilter === "INACTIVE" && s.isActive) return false;

      if (roleFilter === "CUSTOM" && !s.isCustomPermissions) return false;
      if (roleFilter !== "ALL" && roleFilter !== "CUSTOM") {
        const rid = s.customRoleId || s.role_id || s.customRole?.id || "";
        if (rid !== roleFilter) return false;
      }

      if (q) {
        const roleLabel = s.customRoleName || s.customRole?.name || s.role || "";
        const hay = `${s.name} ${s.email} ${s.phone || ""} ${s.username || ""} ${roleLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [staffs, search, statusFilter, roleFilter]);

  useEffect(() => {
    setPage(1);
  }, [search, roleFilter, statusFilter]);

  const {
    pageItems: pageStaffs,
    currentPage,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
  } = useMemo(() => paginateList(filteredStaffs, page, 20), [filteredStaffs, page]);

  const openEditModal = (s: StaffRecord) => {
    setEditStaff(s);
    setEditForm({
      name: s.name,
      email: s.email,
      phone: s.phone || "",
      roleTitle: s.role || "",
      role_id: s.customRoleId || s.role_id || s.customRole?.id || "",
      newPassword: "",
    });
    setShowEditPassword(false);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editStaff) return;
    if (!editForm.name.trim() || editForm.name.trim().length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }
    if (!editForm.email.trim()) {
      toast.error("Email is required.");
      return;
    }
    if (editForm.newPassword && editForm.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }

    setActionLoading(true);
    try {
      const payload: Record<string, unknown> = {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        phone: editForm.phone.trim(),
        role: editForm.roleTitle.trim() || null,
        role_id: editForm.role_id || null,
      };
      if (editForm.newPassword.trim()) {
        payload.password = editForm.newPassword;
      }

      const res = await fetch(`/api/bizpharma/staff/${encodeURIComponent(editStaff.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message || "Failed to update staff member");
        return;
      }

      toast.success(
        editForm.newPassword.trim()
          ? `Updated profile and password for ${editForm.name.trim()}`
          : `Updated staff member ${editForm.name.trim()}`
      );
      setEditStaff(null);
      loadAll();
    } catch {
      toast.error("Network error while updating staff member");
    } finally {
      setActionLoading(false);
    }
  };

  const openPermModal = (s: StaffRecord) => {
    setPermStaff(s);
    const hasCustom =
      Boolean(s.isCustomPermissions) ||
      (Array.isArray(s.customModules) && s.customModules.length > 0) ||
      !(s.customRoleId || s.role_id || s.customRole?.id);
    setPermAccessMode(hasCustom ? "custom" : "role");
    setPermSelectedRoleId(
      s.customRoleId || s.role_id || s.customRole?.id || (roles[0]?.id ?? "")
    );
    setPermSelectedIds(getEffectivePermissions(s, roles));
  };

  const togglePermId = (id: string) => {
    setPermSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSavePermissions = async () => {
    if (!permStaff) return;
    if (permAccessMode === "custom" && permSelectedIds.length === 0) {
      toast.error("Select at least one permission or switch to a Platform Role.");
      return;
    }
    if (permAccessMode === "role" && !permSelectedRoleId) {
      toast.error("Please select a Platform Role.");
      return;
    }

    setActionLoading(true);
    try {
      const payload: Record<string, unknown> =
        permAccessMode === "custom"
          ? {
              role_id: null,
              custom_modules: permSelectedIds,
              permissions: permSelectedIds,
            }
          : {
              role_id: permSelectedRoleId,
              custom_modules: [],
              permissions: [],
            };

      const res = await fetch(`/api/bizpharma/staff/${encodeURIComponent(permStaff.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message || "Failed to update permissions");
        return;
      }

      toast.success(`Permissions updated for ${permStaff.name}`);
      setPermStaff(null);
      loadAll();
    } catch {
      toast.error("Network error while updating permissions");
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleActive = async (s: StaffRecord) => {
    const nextActive = !s.isActive;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/bizpharma/staff/${encodeURIComponent(s.id)}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message || "Failed to update status");
        return;
      }
      toast.success(nextActive ? `${s.name} activated` : `${s.name} deactivated`);
      loadAll();
    } catch {
      toast.error("Network error while updating status");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteStaff = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/bizpharma/staff/${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message || "Failed to delete staff member");
        return;
      }
      toast.success(`Deleted staff member ${deleteTarget.name}`);
      setDeleteTarget(null);
      loadAll();
    } catch {
      toast.error("Network error while deleting staff member");
    } finally {
      setActionLoading(false);
    }
  };

  const totalStaff = staffs.length;
  const activeCount = staffs.filter((s) => s.isActive).length;
  const inactiveCount = totalStaff - activeCount;

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#0167D6]/10 rounded-lg text-[#0167D6]">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900">BizPharma Staff List</h1>
                <Badge className="bg-blue-50 text-[#0167D6] border border-blue-200 font-semibold text-[11px] inline-flex items-center gap-1">
                  <Stethoscope className="w-3 h-3" />
                  BizPharma
                </Badge>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                View BizPharma platform staff accounts, inspect module permissions, edit details & passwords, and toggle access.
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={loadAll}
            disabled={loading}
            className="gap-1.5 border-slate-300 text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Link href="/dashboard/bizpharma/staffs/create">
            <Button size="sm" className="bg-[#0167D6] hover:bg-[#0155B5] !text-white gap-1.5 shadow-sm">
              <UserPlus className="w-4 h-4" />
              Create Staff
            </Button>
          </Link>
        </div>
      </div>

      <BizPharmaStaffKpisAndFilters
        totalStaff={totalStaff}
        activeCount={activeCount}
        inactiveCount={inactiveCount}
        roles={roles}
        apiError={apiError}
        loadAll={loadAll}
        search={search}
        setSearch={setSearch}
        roleFilter={roleFilter}
        setRoleFilter={setRoleFilter}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
      />

      <BizPharmaStaffTable
        loading={loading}
        pageStaffs={pageStaffs}
        roles={roles}
        permLabelMap={permLabelMap}
        getEffectivePermissions={getEffectivePermissions}
        actionLoading={actionLoading}
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        onPageChange={setPage}
        onOpenPermModal={openPermModal}
        onOpenEditModal={openEditModal}
        onToggleActive={handleToggleActive}
        onDeleteTarget={setDeleteTarget}
      />

      <BizPharmaStaffModals
        roles={roles}
        availablePermissions={availablePermissions}
        groupedPermissions={groupedPermissions}
        actionLoading={actionLoading}
        generateStrongPassword={generateStrongPassword}
        editStaff={editStaff}
        editForm={editForm}
        setEditForm={setEditForm}
        showEditPassword={showEditPassword}
        setShowEditPassword={setShowEditPassword}
        onCloseEdit={() => setEditStaff(null)}
        onSaveEdit={handleSaveEdit}
        permStaff={permStaff}
        permAccessMode={permAccessMode}
        setPermAccessMode={setPermAccessMode}
        permSelectedRoleId={permSelectedRoleId}
        setPermSelectedRoleId={setPermSelectedRoleId}
        permSelectedIds={permSelectedIds}
        setPermSelectedIds={setPermSelectedIds}
        onTogglePermId={togglePermId}
        onClosePerm={() => setPermStaff(null)}
        onSavePermissions={handleSavePermissions}
        deleteTarget={deleteTarget}
        onCloseDelete={() => setDeleteTarget(null)}
        onConfirmDelete={handleDeleteStaff}
      />
    </div>
  );
}
