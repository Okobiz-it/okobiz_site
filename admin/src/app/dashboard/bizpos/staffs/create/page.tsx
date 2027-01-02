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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/lib/utils/toast";
import BizPosModuleAssignmentPanel from "./BizPosModuleAssignmentPanel";

interface PermissionItem {
  id: number;
  name: string;
  code: string;
  module: string;
}

interface RoleItem {
  id: number;
  name: string;
  description?: string | null;
  permissions?: Array<{
    role_id: number;
    permission_id: number;
    permission: PermissionItem;
  }>;
}

interface ModuleItem {
  id: string;
  code: string;
  name: string;
  description: string;
  href: string;
}

function generateStrongPassword(length = 12): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$!";
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

export default function BizPosCreateStaffPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [accessMode, setAccessMode] = useState<"custom" | "role">("custom");
  const [selectedRoleId, setSelectedRoleId] = useState<string>("");
  const [selectedModuleCodes, setSelectedModuleCodes] = useState<string[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldsUnlocked, setFieldsUnlocked] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const rolesQuery = useQuery({
    queryKey: queryKeys.bizpos.roles(),
    queryFn: () =>
      apiJson<{
        success: boolean;
        data?: { roles?: RoleItem[]; permissions?: PermissionItem[]; modules?: ModuleItem[] };
      }>("/api/bizpos/roles"),
  });

  const roles = rolesQuery.data?.data?.roles ?? [];
  const permissions = rolesQuery.data?.data?.permissions ?? [];
  const modules = rolesQuery.data?.data?.modules ?? [];
  const loadingMeta = rolesQuery.isLoading || (rolesQuery.isFetching && !rolesQuery.data);
  const apiError = rolesQuery.error instanceof Error ? rolesQuery.error.message : null;
  const loadRolesAndModules = () => {
    void rolesQuery.refetch();
  };

  const toggleModule = (code: string) => {
    setSelectedModuleCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const selectAllModules = () => {
    setSelectedModuleCodes(modules.map((m) => m.code));
  };

  const clearAllModules = () => {
    setSelectedModuleCodes([]);
  };

  const selectedRoleObj = useMemo(
    () => roles.find((r) => String(r.id) === selectedRoleId) || null,
    [roles, selectedRoleId]
  );

  const createStaffMutation = useMutation({
    mutationFn: async () => {
      let roleIdToUse = Number(selectedRoleId);

      // If Custom Permissions mode, create a dedicated role via POST /api/bizpos/roles first
      if (accessMode === "custom") {
        const permIds = selectedModuleCodes
          .map((code) => permissions.find((p) => p.code === code)?.id)
          .filter((id): id is number => typeof id === "number");

        if (permIds.length === 0) {
          throw new Error("Could not map selected modules to permission IDs");
        }

        const roleJson = await apiJson<{ success: boolean; data?: { id?: number; role?: { id?: number } } }>(
          "/api/bizpos/roles",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: `${form.name.trim()} (${Date.now().toString().slice(-4)})`,
              description: `Custom access for ${form.email.trim()}`,
              permission_ids: permIds,
            }),
          }
        );
        const createdRoleId = Number(roleJson.data?.id || roleJson.data?.role?.id);
        if (!createdRoleId) {
          throw new Error("Role created but role_id was not returned");
        }
        roleIdToUse = createdRoleId;
      }

      return apiJson("/api/bizpos/staffs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password.trim(),
          role_id: roleIdToUse,
        }),
      });
    },
    onSuccess: () => {
      toast.success(`Staff member "${form.name.trim()}" created successfully`);
      void queryClient.invalidateQueries({ queryKey: queryKeys.bizpos.staffs() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.bizpos.roles() });
      router.push("/dashboard/bizpos/staffs");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to create staff member");
    },
  });

  const submitting = createStaffMutation.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.password.trim()) {
      toast.error("Please fill in Name, Email, Phone, and Password");
      return;
    }

    if (accessMode === "role" && !selectedRoleId) {
      toast.error("Please select a Platform Role");
      return;
    }

    if (accessMode === "custom" && selectedModuleCodes.length === 0) {
      toast.error("Please select at least one module permission");
      return;
    }

    createStaffMutation.mutate();
  };

  return (
    <div className="space-y-5 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 shadow-2xs">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0167D6] border border-blue-200 flex items-center justify-center shrink-0">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              Create BizPos Staff
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Create a platform operator account and assign either a Platform Role or Custom Module Permissions.
            </p>
          </div>
        </div>
        <Link href="/dashboard/bizpos/staffs">
          <Button variant="outline" size="sm" className="h-9 text-xs cursor-pointer">
            <Users className="w-3.5 h-3.5 mr-1.5" /> View Staff List
          </Button>
        </Link>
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

      <form onSubmit={handleSubmit} autoComplete="off" noValidate className="space-y-5">
        {/* Staff Details */}
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs">
          <CardContent className="p-5 space-y-4 text-xs">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="font-bold text-sm text-slate-900 dark:text-white">
                Staff Account Information
              </h2>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                Basic credentials for logging into the BizPos Super Admin portal.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <Input
                  name="bizpos_staff_name"
                  autoComplete="off"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Rahim Uddin"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <Input
                  type="email"
                  name="bizpos_staff_email"
                  autoComplete="off"
                  readOnly={!fieldsUnlocked}
                  onFocus={() => setFieldsUnlocked(true)}
                  onPointerDown={() => setFieldsUnlocked(true)}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="e.g. rahim@okobiz.com"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <Input
                  name="bizpos_staff_phone"
                  autoComplete="off"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="e.g. 01700000000"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      type={showPassword ? "text" : "password"}
                      name="bizpos_staff_password"
                      autoComplete="new-password"
                      readOnly={!fieldsUnlocked}
                      onFocus={() => setFieldsUnlocked(true)}
                      onPointerDown={() => setFieldsUnlocked(true)}
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder="Strong password"
                      className="pr-9 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2.5 top-2.5 text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setFieldsUnlocked(true);
                      setForm({ ...form, password: generateStrongPassword() });
                      setShowPassword(true);
                    }}
                    className="cursor-pointer shrink-0 text-xs"
                  >
                    <KeyRound className="w-3.5 h-3.5 mr-1" /> Generate
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Role vs Custom Permissions */}
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs">
          <CardContent className="p-5">
            <BizPosModuleAssignmentPanel
              loadingMeta={loadingMeta}
              accessMode={accessMode}
              onAccessModeChange={setAccessMode}
              modules={modules}
              selectedModuleCodes={selectedModuleCodes}
              onToggleModule={toggleModule}
              onSelectAllModules={selectAllModules}
              onClearAllModules={clearAllModules}
              roles={roles}
              selectedRoleId={selectedRoleId}
              onSelectedRoleIdChange={setSelectedRoleId}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Link href="/dashboard/bizpos/staffs">
            <Button type="button" variant="outline" className="text-xs cursor-pointer">
              Cancel
            </Button>
          </Link>
          <Button
            type="submit"
            disabled={submitting || loadingMeta}
            className="bg-[#0167D6] hover:bg-blue-700 !text-white text-xs font-semibold px-5 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> Creating Staff...
              </>
            ) : (
              <>
                <UserPlus className="w-3.5 h-3.5 mr-1.5" /> Create Staff Account
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
