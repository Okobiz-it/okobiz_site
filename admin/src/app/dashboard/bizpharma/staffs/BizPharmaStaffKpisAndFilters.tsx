"use client";

import React from "react";
import { Users, CheckCircle2, ShieldCheck, AlertCircle, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import type { PlatformRoleItem } from "./bizpharma-staff-types";

interface BizPharmaStaffKpisAndFiltersProps {
  totalStaff: number;
  activeCount: number;
  inactiveCount: number;
  roles: PlatformRoleItem[];
  apiError: string | null;
  loadAll: () => void;
  search: string;
  setSearch: (v: string) => void;
  roleFilter: string;
  setRoleFilter: (v: string) => void;
  statusFilter: "ALL" | "ACTIVE" | "INACTIVE";
  setStatusFilter: (v: "ALL" | "ACTIVE" | "INACTIVE") => void;
}

export default function BizPharmaStaffKpisAndFilters({
  totalStaff,
  activeCount,
  inactiveCount,
  roles,
  apiError,
  loadAll,
  search,
  setSearch,
  roleFilter,
  setRoleFilter,
  statusFilter,
  setStatusFilter,
}: BizPharmaStaffKpisAndFiltersProps) {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-slate-200 shadow-sm bg-white">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Staff</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{totalStaff}</p>
            </div>
            <div className="p-2.5 rounded-lg bg-blue-50 text-[#0167D6]">
              <Users className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 shadow-sm bg-white">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Accounts</p>
              <p className="text-2xl font-bold text-emerald-700 mt-1">
                {activeCount}
                {inactiveCount > 0 && (
                  <span className="text-xs font-medium text-slate-500 ml-1.5">
                    ({inactiveCount} inactive)
                  </span>
                )}
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 shadow-sm bg-white">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Platform Roles</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{roles.length}</p>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-100 text-slate-700">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {apiError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3 text-red-800 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
          <div className="flex-1">
            <p className="font-semibold">Unable to fetch BizPharma staff records</p>
            <p className="text-xs text-red-700 mt-0.5">{apiError}</p>
          </div>
          <Button variant="outline" size="sm" onClick={loadAll} className="border-red-300 text-red-700 bg-white">
            Retry
          </Button>
        </div>
      )}

      <Card className="border-slate-200 shadow-sm bg-white">
        <CardContent className="p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone, username, role..."
              className="pl-9 h-10 bg-white text-slate-900 border-slate-300 placeholder:text-slate-400"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800 min-w-[180px]"
          >
            <option value="ALL">All Roles & Custom</option>
            <option value="CUSTOM">Custom Permissions Only</option>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "ALL" | "ACTIVE" | "INACTIVE")}
            className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800 min-w-[140px]"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </CardContent>
      </Card>

    </>
  );
}
