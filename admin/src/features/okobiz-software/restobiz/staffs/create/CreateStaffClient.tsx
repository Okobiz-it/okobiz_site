"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UserPlus,
  Users,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  UtensilsCrossed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/lib/utils/toast";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import {
  ALL_RESTOBIZ_PERMISSIONS,
  type RestobizRoleItem,
  generateStrongPassword,
} from "../restobiz-staff-types";
import RestobizPermissionPanel from "./RestobizPermissionPanel";

export default function RestobizCreateStaffPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [accessMode, setAccessMode] = useState<"custom" | "role">("custom");
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldsUnlocked, setFieldsUnlocked] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    department: "",
    password: "",
  });

  const rolesQuery = useQuery({
    queryKey: queryKeys.restobiz.roles(),
    queryFn: () => apiJson<{ success: boolean; data?: RestobizRoleItem[] }>("/api/restobiz/roles"),
  });

  const roles = Array.isArray(rolesQuery.data?.data) ? rolesQuery.data.data : [];
  const loadingMeta = rolesQuery.isLoading || (rolesQuery.isFetching && !rolesQuery.data);
  const apiError = rolesQuery.error instanceof Error ? rolesQuery.error.message : null;

  const togglePermission = (key: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const toggleGroup = (keys: string[]) => {
    const allSelected = keys.every((k) => selectedPermissions.includes(k));
    if (allSelected) {
      setSelectedPermissions((prev) => prev.filter((k) => !keys.includes(k)));
    } else {
      setSelectedPermissions((prev) => Array.from(new Set([...prev, ...keys])));
    }
  };

  const handleReset = () => {
    setForm({
      name: "",
      email: "",
      phone: "",
      department: "",
      password: "",
    });
    setSelectedRole("");
    setSelectedPermissions([]);
  };

  const createMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiJson("/api/restobiz/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      toast.success(`Restobiz staff member "${form.name.trim()}" created successfully`);
      void queryClient.invalidateQueries({ queryKey: queryKeys.restobiz.staffs() });
      router.push("/dashboard/restobiz/staffs");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to create Restobiz staff member");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Full name is required.");
      return;
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    if (accessMode === "custom" && selectedPermissions.length === 0) {
      toast.error("Please select at least one permission or switch to Platform Role.");
      return;
    }
    if (accessMode === "role" && !selectedRole) {
      toast.error("Please select a Platform Role.");
      return;
    }

    const payload: Record<string, unknown> = {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
    };
    if (form.phone.trim()) payload.phone = form.phone.trim();
    if (form.department.trim()) payload.department = form.department.trim();

    if (accessMode === "custom") {
      payload.permissions = selectedPermissions;
    } else {
      payload.role = selectedRole;
    }

    createMutation.mutate(payload);
  };

  return (
    <div className="space-y-6 pb-10 w-full">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#0167D6]/10 rounded-lg text-[#0167D6]">
            <UserPlus className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                Create Restobiz Staff
              </h1>
              <Badge className="bg-blue-50 text-[#0167D6] border border-blue-200 font-semibold text-[11px] inline-flex items-center gap-1">
                <UtensilsCrossed className="w-3 h-3" />
                Restobiz
              </Badge>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Register a new Restobiz Super Admin staff account with custom module permissions or a Platform Role.
            </p>
          </div>
        </div>
        <Link href="/dashboard/restobiz/staffs">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Users className="w-4 h-4" />
            View Staff List
          </Button>
        </Link>
      </div>

      {apiError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3 text-red-800 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
          <div className="flex-1">
            <p className="font-semibold">Unable to fetch Restobiz roles metadata</p>
            <p className="text-xs text-red-700 mt-0.5">{apiError}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void rolesQuery.refetch()}
            className="border-red-300 text-red-700 bg-white cursor-pointer"
          >
            Retry
          </Button>
        </div>
      )}

      <form onSubmit={handleSubmit} autoComplete="off" noValidate className="space-y-5">
        {/* Card 1: Staff Account Information */}
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-sm">
          <CardContent className="p-6 space-y-5">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#0167D6]" />
                Staff Account Information
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Basic credentials for logging into the Restobiz Super Admin portal.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <Input
                  name="restobiz_staff_name"
                  autoComplete="off"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Rahim Uddin"
                  className="h-10 bg-white dark:bg-slate-950 text-slate-900 dark:text-white border-slate-300 dark:border-slate-700 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <Input
                  type="email"
                  name="restobiz_staff_email"
                  autoComplete="off"
                  readOnly={!fieldsUnlocked}
                  onFocus={() => setFieldsUnlocked(true)}
                  onPointerDown={() => setFieldsUnlocked(true)}
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="e.g. rahim@restobiz.com"
                  className="h-10 bg-white dark:bg-slate-950 text-slate-900 dark:text-white border-slate-300 dark:border-slate-700 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Phone Number <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <Input
                  name="restobiz_staff_phone"
                  autoComplete="off"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+8801700000000"
                  className="h-10 bg-white dark:bg-slate-950 text-slate-900 dark:text-white border-slate-300 dark:border-slate-700 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Department <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <Input
                  name="restobiz_staff_department"
                  autoComplete="off"
                  value={form.department}
                  onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
                  placeholder="e.g. Operations, Support"
                  className="h-10 bg-white dark:bg-slate-950 text-slate-900 dark:text-white border-slate-300 dark:border-slate-700 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Initial Password <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Input
                      type={showPassword ? "text" : "password"}
                      name="restobiz_staff_password"
                      autoComplete="new-password"
                      readOnly={!fieldsUnlocked}
                      onFocus={() => setFieldsUnlocked(true)}
                      onPointerDown={() => setFieldsUnlocked(true)}
                      value={form.password}
                      onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                      placeholder="Min 6 characters"
                      className="h-10 pr-10 font-mono bg-white dark:bg-slate-950 text-slate-900 dark:text-white border-slate-300 dark:border-slate-700 placeholder:text-slate-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 cursor-pointer"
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
                      setForm((p) => ({ ...p, password: generateStrongPassword() }));
                      setShowPassword(true);
                    }}
                    className="h-10 shrink-0 border-slate-300 text-slate-700 hover:bg-slate-50 gap-1.5 cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    Generate
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Role vs Custom Permissions */}
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-sm">
          <CardContent className="p-6">
            <RestobizPermissionPanel
              loadingMeta={loadingMeta}
              accessMode={accessMode}
              onAccessModeChange={setAccessMode}
              roles={roles}
              selectedRole={selectedRole}
              onSelectedRoleChange={setSelectedRole}
              selectedPermissions={selectedPermissions}
              onTogglePermission={togglePermission}
              onToggleGroup={toggleGroup}
              onSelectAll={() => setSelectedPermissions(ALL_RESTOBIZ_PERMISSIONS.map((p) => p.key))}
              onClearAll={() => setSelectedPermissions([])}
            />
          </CardContent>
        </Card>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-1">
          <Button
            type="button"
            variant="outline"
            onClick={handleReset}
            className="border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Reset Form
          </Button>
          <Button
            type="submit"
            disabled={createMutation.isPending || loadingMeta}
            className="bg-[#0167D6] hover:bg-[#0155B5] !text-white gap-2 shadow-sm px-6 cursor-pointer"
          >
            {createMutation.isPending ? (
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
    </div>
  );
}
