"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
import { toast } from "@/lib/toast";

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
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [permissions, setPermissions] = useState<PermissionItem[]>([]);
  const [modules, setModules] = useState<ModuleItem[]>([]);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const [accessMode, setAccessMode] = useState<"custom" | "role">("custom");
  const [selectedRoleId, setSelectedRoleId] = useState<string>("");
  const [selectedModuleCodes, setSelectedModuleCodes] = useState<string[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const loadRolesAndModules = useCallback(async () => {
    setLoadingMeta(true);
    setApiError(null);
    try {
      const res = await fetch("/api/bizpos/roles");
      const json = await res.json();
      if (!res.ok || !json.success) {
        setApiError(json.message || "Failed to load roles and modules");
      } else {
        const data = json.data || {};
        const roleList: RoleItem[] = Array.isArray(data.roles) ? data.roles : [];
        const permList: PermissionItem[] = Array.isArray(data.permissions) ? data.permissions : [];
        const modList: ModuleItem[] = Array.isArray(data.modules) ? data.modules : [];
        setRoles(roleList);
        setPermissions(permList);
        setModules(modList);
        if (roleList.length > 0 && !selectedRoleId) {
          setSelectedRoleId(String(roleList[0].id));
        }
      }
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoadingMeta(false);
    }
  }, [selectedRoleId]);

  useEffect(() => {
    loadRolesAndModules();
  }, [loadRolesAndModules]);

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

  const handleSubmit = async (e: React.FormEvent) => {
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

    setSubmitting(true);
    try {
      let roleIdToUse = Number(selectedRoleId);

      // If Custom Permissions mode, create a dedicated role via POST /api/bizpos/roles first
      if (accessMode === "custom") {
        const permIds = selectedModuleCodes
          .map((code) => permissions.find((p) => p.code === code)?.id)
          .filter((id): id is number => typeof id === "number");

        if (permIds.length === 0) {
          toast.error("Could not map selected modules to permission IDs");
          setSubmitting(false);
          return;
        }

        const roleRes = await fetch("/api/bizpos/roles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: `${form.name.trim()} (${Date.now().toString().slice(-4)})`,
            description: `Custom access for ${form.email.trim()}`,
            permission_ids: permIds,
          }),
        });
        const roleJson = await roleRes.json();
        if (!roleRes.ok || !roleJson.success) {
          toast.error(roleJson.message || "Failed to create custom permission role");
          setSubmitting(false);
          return;
        }
        const createdRoleId = Number(roleJson.data?.id || roleJson.data?.role?.id);
        if (!createdRoleId) {
          toast.error("Role created but role_id was not returned");
          setSubmitting(false);
          return;
        }
        roleIdToUse = createdRoleId;
      }

      const staffRes = await fetch("/api/bizpos/staffs", {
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
      const staffJson = await staffRes.json();

      if (staffRes.ok && staffJson.success) {
        toast.success(`Staff member "${form.name.trim()}" created successfully`);
        router.push("/dashboard/bizpos/staffs");
      } else {
        toast.error(staffJson.message || "Failed to create staff member");
      }
    } finally {
      setSubmitting(false);
    }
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

      <form onSubmit={handleSubmit} className="space-y-5">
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
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Rahim Uddin"
                  required
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="e.g. rahim@okobiz.com"
                  required
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="e.g. 01700000000"
                  required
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
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder="Strong password"
                      className="pr-9 font-mono"
                      required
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
          <CardContent className="p-5 space-y-4 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h2 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#0167D6]" />
                  Assign Role or Custom Permissions
                </h2>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Choose an existing Platform Role or tick individual sidebar module permissions.
                </p>
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-0.5 self-start">
                <button
                  type="button"
                  onClick={() => setAccessMode("custom")}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition ${
                    accessMode === "custom"
                      ? "bg-[#0167D6] !text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Custom Permissions
                </button>
                <button
                  type="button"
                  onClick={() => setAccessMode("role")}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition ${
                    accessMode === "role"
                      ? "bg-[#0167D6] !text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Platform Role
                </button>
              </div>
            </div>

            {loadingMeta ? (
              <div className="py-8 text-center text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading roles and permissions...
              </div>
            ) : accessMode === "custom" ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
                    <CheckSquare className="w-4 h-4 text-[#0167D6]" />
                    <span>Permission Assignment (Sidebar Menu Access)</span>
                    <Badge className="bg-blue-50 text-[#0167D6] border-blue-200 text-[10px] font-bold">
                      {selectedModuleCodes.length} / {modules.length}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={selectAllModules}
                      className="text-[#0167D6] hover:underline cursor-pointer"
                    >
                      Select All
                    </button>
                    <span className="text-slate-300">•</span>
                    <button
                      type="button"
                      onClick={clearAllModules}
                      className="text-slate-600 hover:underline cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {modules.map((m) => {
                    const checked = selectedModuleCodes.includes(m.code);
                    return (
                      <label
                        key={m.code}
                        className={`flex items-start gap-3 p-3.5 rounded-xl border transition cursor-pointer ${
                          checked
                            ? "border-[#0167D6] bg-blue-50/50 dark:bg-blue-950/20"
                            : "border-slate-200 dark:border-slate-800 hover:border-slate-300 bg-white dark:bg-slate-950"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleModule(m.code)}
                          className="mt-0.5 w-4 h-4 accent-[#0167D6]"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <span>{m.name}</span>
                            <span className="font-mono text-[10px] text-slate-500 font-normal">
                              {m.code}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">
                            {m.description}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Select Platform Role
                  </label>
                  <select
                    value={selectedRoleId}
                    onChange={(e) => setSelectedRoleId(e.target.value)}
                    className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-xs font-medium"
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={String(r.id)}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedRoleObj && (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="font-bold text-slate-900 dark:text-white">
                      {selectedRoleObj.name}
                    </div>
                    {selectedRoleObj.description && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">
                        {selectedRoleObj.description}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(selectedRoleObj.permissions || []).map((rp) => (
                        <Badge
                          key={rp.permission_id}
                          className="bg-blue-50 text-[#0167D6] border-blue-200 text-[10px] font-semibold"
                        >
                          {rp.permission.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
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
