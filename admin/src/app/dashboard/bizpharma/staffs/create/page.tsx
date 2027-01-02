"use client";

import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import { useRouter } from "next/navigation";
import {
  UserPlus,
  Users,
  ShieldCheck,
  CheckSquare,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/lib/utils/toast";
import PermissionAssignmentPanel from "./PermissionAssignmentPanel";

interface PlatformRoleItem {
  id: string;
  name: string;
  description?: string | null;
  permissions: string[];
  isSystem?: boolean;
  isActive?: boolean;
  userCount?: number;
}

interface AvailablePermissionItem {
  id: string;
  name: string;
  category: string;
  description: string;
}

function generateStrongPassword(length = 12): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$!";
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

export default function BizPharmaCreateStaffPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [accessMode, setAccessMode] = useState<"custom" | "role">("custom");
  const [selectedRoleId, setSelectedRoleId] = useState<string>("");
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldsUnlocked, setFieldsUnlocked] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    username: "",
    phone: "",
    roleTitle: "",
    password: "",
  });

  const permissionsQuery = useQuery({
    queryKey: queryKeys.bizpharma.permissions(),
    queryFn: () =>
      apiJson<{
        success: boolean;
        data?: { roles?: PlatformRoleItem[]; availablePermissions?: AvailablePermissionItem[] };
      }>("/api/bizpharma/staff/permissions"),
  });

  const roles = permissionsQuery.data?.data?.roles ?? [];
  const availablePermissions = permissionsQuery.data?.data?.availablePermissions ?? [];
  const loadingMeta = permissionsQuery.isLoading || (permissionsQuery.isFetching && !permissionsQuery.data);
  const apiError = permissionsQuery.error instanceof Error ? permissionsQuery.error.message : null;
  const loadMeta = () => {
    void permissionsQuery.refetch();
  };

  const groupedPermissions = useMemo(() => {
    const groups = new Map<string, AvailablePermissionItem[]>();
    availablePermissions.forEach((perm) => {
      const cat = perm.category || "General";
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat)!.push(perm);
    });
    return Array.from(groups.entries());
  }, [availablePermissions]);

  const selectedRoleObj = useMemo(
    () => roles.find((r) => r.id === selectedRoleId) || null,
    [roles, selectedRoleId]
  );

  const permLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    availablePermissions.forEach((p) => map.set(p.id, p.name));
    return map;
  }, [availablePermissions]);

  const togglePermission = (permId: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permId) ? prev.filter((id) => id !== permId) : [...prev, permId]
    );
  };

  const selectAllPermissions = () => {
    setSelectedPermissions(availablePermissions.map((p) => p.id));
  };

  const clearAllPermissions = () => {
    setSelectedPermissions([]);
  };

  const handleReset = () => {
    setForm({
      name: "",
      email: "",
      username: "",
      phone: "",
      roleTitle: "",
      password: "",
    });
    setSelectedPermissions([]);
    setSelectedRoleId("");
  };

  const createStaffMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiJson("/api/bizpharma/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      toast.success(`BizPharma staff member "${form.name.trim()}" created successfully`);
      void queryClient.invalidateQueries({ queryKey: queryKeys.bizpharma.staffs() });
      router.push("/dashboard/bizpharma/staffs");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to create BizPharma staff member");
    },
  });

  const submitting = createStaffMutation.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || form.name.trim().length < 2) {
      toast.error("Full name must be at least 2 characters.");
      return;
    }
    if (!form.email.trim()) {
      toast.error("Email address is required.");
      return;
    }
    if (!form.phone.trim()) {
      toast.error("Phone number is required.");
      return;
    }
    if (form.username.trim() && form.username.trim().length < 3) {
      toast.error("Username must be at least 3 characters if provided.");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    if (accessMode === "custom" && selectedPermissions.length === 0) {
      toast.error("Please select at least one module permission.");
      return;
    }
    if (accessMode === "role" && !selectedRoleId) {
      toast.error("Please select a platform role.");
      return;
    }

    const payload: Record<string, unknown> = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      password: form.password,
    };
    if (form.username.trim()) {
      payload.username = form.username.trim();
    }
    if (form.roleTitle.trim()) {
      payload.role = form.roleTitle.trim();
    }

    if (accessMode === "custom") {
      payload.role_id = null;
      payload.custom_modules = selectedPermissions;
      payload.permissions = selectedPermissions;
    } else {
      payload.role_id = selectedRoleId;
    }

    createStaffMutation.mutate(payload);
  };

  return (
    <div className="space-y-6 pb-10 w-full">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#0167D6]/10 rounded-lg text-[#0167D6]">
              <UserPlus className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900">Create BizPharma Staff</h1>
                <Badge className="bg-blue-50 text-[#0167D6] border border-blue-200 font-semibold text-[11px] inline-flex items-center gap-1">
                  <Stethoscope className="w-3 h-3" />
                  BizPharma
                </Badge>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Register a new BizPharma Super Admin staff account with custom module permissions or a Platform Role.
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/dashboard/bizpharma/staffs">
            <Button variant="outline" size="sm" className="gap-1.5 border-slate-300 text-slate-700 hover:bg-slate-50">
              <Users className="w-4 h-4" />
              View Staff List
            </Button>
          </Link>
        </div>
      </div>

      {apiError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3 text-red-800 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
          <div className="flex-1">
            <p className="font-semibold">Unable to fetch BizPharma roles & permissions metadata</p>
            <p className="text-xs text-red-700 mt-0.5">{apiError}</p>
          </div>
          <Button variant="outline" size="sm" onClick={loadMeta} className="border-red-300 text-red-700 bg-white">
            Retry
          </Button>
        </div>
      )}

      <Card className="border-slate-200 shadow-sm bg-white w-full">
        <CardContent className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} autoComplete="off" noValidate className="space-y-7">
            {/* Staff Details Section */}
            <div>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#0167D6]" />
                Staff Account Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    name="bizpharma_staff_name"
                    autoComplete="off"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Jane Doe"
                    className="h-10 bg-white text-slate-900 border-slate-300 placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="email"
                    name="bizpharma_staff_email"
                    autoComplete="off"
                    readOnly={!fieldsUnlocked}
                    onFocus={() => setFieldsUnlocked(true)}
                    onPointerDown={() => setFieldsUnlocked(true)}
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="jane@okobiz.com"
                    className="h-10 bg-white text-slate-900 border-slate-300 placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <Input
                    name="bizpharma_staff_phone"
                    autoComplete="off"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="+8801700000000"
                    className="h-10 bg-white text-slate-900 border-slate-300 placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Username <span className="text-slate-400 font-normal">(Optional, min 3 chars)</span>
                  </label>
                  <Input
                    name="bizpharma_staff_username"
                    autoComplete="off"
                    value={form.username}
                    onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                    placeholder="e.g. jane_admin"
                    className="h-10 bg-white text-slate-900 border-slate-300 placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Designation / Role Label <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <Input
                    name="bizpharma_staff_role_label"
                    autoComplete="off"
                    value={form.roleTitle}
                    onChange={(e) => setForm((f) => ({ ...f, roleTitle: e.target.value }))}
                    placeholder="e.g. Support Lead, Pharmacy Auditor, CTO"
                    className="h-10 bg-white text-slate-900 border-slate-300 placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Initial Password <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Input
                        type={showPassword ? "text" : "password"}
                        name="bizpharma_staff_password"
                        autoComplete="new-password"
                        readOnly={!fieldsUnlocked}
                        onFocus={() => setFieldsUnlocked(true)}
                        onPointerDown={() => setFieldsUnlocked(true)}
                        value={form.password}
                        onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                        placeholder="Min 6 characters"
                        className="h-10 pr-10 bg-white text-slate-900 border-slate-300 placeholder:text-slate-400"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                        title={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setFieldsUnlocked(true);
                        setForm((f) => ({ ...f, password: generateStrongPassword() }));
                        setShowPassword(true);
                      }}
                      className="h-10 shrink-0 border-slate-300 text-slate-700 hover:bg-slate-50 gap-1.5"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      Generate
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <hr className="border-slate-200" />

            {/* Permissions & Role Assignment */}
            <PermissionAssignmentPanel
              loadingMeta={loadingMeta}
              accessMode={accessMode}
              onAccessModeChange={setAccessMode}
              roles={roles}
              selectedRoleId={selectedRoleId}
              onSelectedRoleIdChange={setSelectedRoleId}
              availablePermissions={availablePermissions}
              groupedPermissions={groupedPermissions}
              selectedPermissions={selectedPermissions}
              onTogglePermission={togglePermission}
              onSelectAll={selectAllPermissions}
              onClearAll={clearAllPermissions}
              permLabelMap={permLabelMap}
            />

            {/* Footer Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                className="border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                Reset Form
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="bg-[#0167D6] hover:bg-[#0155B5] !text-white gap-2 shadow-sm px-6"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Creating Staff...
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    Create Staff Member
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
