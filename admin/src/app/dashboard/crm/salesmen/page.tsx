"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import { UserCheck, Plus, Edit, Phone, Mail, Award, Users, Shield, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/lib/utils/toast";
import { CrmCustomer, CrmSalesman, SalesRoleLevel } from "@/types/crm";
import { CrmAvatar, CrmPageHeader } from "@/components/crm/crm-ui";

const ROLE_BADGE: Record<SalesRoleLevel, string> = {
  "Boss / Director": "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300",
  "Senior Manager": "bg-blue-50 text-[#0167D6] border-blue-200 dark:bg-blue-950/60 dark:text-blue-300",
  "Sales Executive": "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300",
};

export default function CrmSalesHierarchyPage() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<CrmSalesman | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newForm, setNewForm] = useState({
    name: "",
    role_level: "Sales Executive" as SalesRoleLevel,
    role: "Sales Executive",
    reports_to_id: "",
    phone: "",
    email: "",
    territory: "Dhaka",
    monthly_target: 250000,
    commission_rate: 5,
    bio: "",
  });

  const salesmenQuery = useQuery({
    queryKey: queryKeys.crm.salesmen(),
    queryFn: () => apiJson<{ success: boolean; data?: CrmSalesman[] }>("/api/crm/salesmen"),
  });
  const customersQuery = useQuery({
    queryKey: queryKeys.crm.customers(),
    queryFn: () => apiJson<{ success: boolean; data?: CrmCustomer[] }>("/api/crm/customers"),
  });

  const salesmen = salesmenQuery.data?.data ?? [];
  const customers = customersQuery.data?.data ?? [];

  const addMutation = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      apiJson("/api/crm/salesmen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      toast.success("Salesperson added to hierarchy");
      setShowAdd(false);
      setNewForm((prev) => ({ ...prev, name: "", phone: "", email: "", bio: "" }));
      void queryClient.invalidateQueries({ queryKey: queryKeys.crm.salesmen() });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      apiJson("/api/crm/salesmen", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      toast.success("Salesperson profile updated");
      setEditing(null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.crm.salesmen() });
    },
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const manager = salesmen.find((s) => String(s._id) === newForm.reports_to_id);
    addMutation.mutate({ ...newForm, reports_to_name: manager?.name || "" });
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const manager = salesmen.find((s) => String(s._id) === editing.reports_to_id);
    updateMutation.mutate({ ...editing, reports_to_name: manager?.name || "" });
  };

  const orderedLevels: SalesRoleLevel[] = ["Boss / Director", "Senior Manager", "Sales Executive"];

  return (
    <div className="space-y-6 w-full">
      <CrmPageHeader
        icon={UserCheck}
        title="Sales Hierarchy & Ownership"
        subtitle="Boss / Director → Senior Manager → Sales Executives managing leads, bookings, meets & collections"
        actions={
          <Button onClick={() => setShowAdd(true)} className="bg-[#0167D6] hover:bg-blue-700 text-white text-xs font-semibold h-9 px-4 cursor-pointer">
            <Plus className="w-4 h-4 mr-1.5" /> Add Salesperson
          </Button>
        }
      />

      {orderedLevels.map((level) => {
        const members = salesmen.filter((s) => (s.role_level || "Sales Executive") === level);
        if (members.length === 0) return null;
        return (
          <div key={level} className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <Shield className="w-4 h-4 text-[#0167D6]" />
              <h2 className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                {level} ({members.length})
              </h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {members.map((sm) => {
                const owned = customers.filter((c) => c.assigned_salesman_id === String(sm._id));
                const collected = owned.reduce((s, c) => s + (Number(c.paid_amount) || 0), 0);
                const pipeline = owned.reduce((s, c) => s + (Number(c.deal_value) || 0), 0);
                const commission = Math.round(collected * ((sm.commission_rate || 0) / 100));
                const targetPct = sm.monthly_target > 0 ? Math.min(100, Math.round((collected / sm.monthly_target) * 100)) : 0;

                return (
                  <Card key={String(sm._id)} className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs hover:shadow-md transition-all">
                    <CardContent className="p-5 space-y-3.5 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <CrmAvatar
                            name={sm.name}
                            size="md"
                            tone={level === "Boss / Director" ? "indigo" : level === "Senior Manager" ? "blue" : "emerald"}
                          />
                          <div>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{sm.name}</h3>
                            <p className="text-[11px] text-slate-500">{sm.role} · {sm.territory}</p>
                          </div>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setEditing(sm)} className="h-7 rounded-lg text-[11px] cursor-pointer">
                          <Edit className="w-3 h-3 mr-1" /> Edit
                        </Button>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <Badge className={`text-[10px] border font-semibold ${ROLE_BADGE[level]}`}>{level}</Badge>
                        {sm.reports_to_name && (
                          <span className="text-[11px] text-[#0167D6] font-medium">
                            Reports to: {sm.reports_to_name}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1 text-slate-600 dark:text-slate-300 bg-slate-50/80 dark:bg-slate-950/60 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-slate-400" /> {sm.phone}</div>
                        <div className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-400" /> {sm.email}</div>
                      </div>

                      {/* Target Attainment Bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-500 font-medium">Target Attainment</span>
                          <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{targetPct}% of ৳ {(sm.monthly_target || 0).toLocaleString("en-IN")}</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div className="h-full bg-[#0167D6] rounded-full" style={{ width: `${targetPct}%` }} />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950">
                          <span className="text-[10px] text-slate-400 flex items-center gap-1"><Users className="w-3 h-3" /> Owned</span>
                          <span className="font-bold text-sm">{owned.length}</span>
                        </div>
                        <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950">
                          <span className="text-[10px] text-slate-400 block">Pipeline</span>
                          <span className="font-bold text-xs font-mono text-[#0167D6]">৳ {pipeline.toLocaleString("en-IN")}</span>
                        </div>
                        <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                          <span className="text-[10px] text-emerald-700 flex items-center gap-0.5"><Award className="w-3 h-3" /> {sm.commission_rate}%</span>
                          <span className="font-bold text-xs font-mono text-emerald-700">৳ {commission.toLocaleString("en-IN")}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        );
      })}

      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-2.5">
              <h2 className="text-base font-bold">Update Salesperson Profile</h2>
              <button onClick={() => setEditing(null)} className="cursor-pointer"><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-3 text-xs">
              <div><label className="font-semibold block mb-1">Full Name</label><Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required /></div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-semibold block mb-1">Hierarchy Level</label>
                  <select value={editing.role_level} onChange={(e) => setEditing({ ...editing, role_level: e.target.value as SalesRoleLevel })} className="w-full h-9 rounded-lg border px-2 bg-white dark:bg-slate-950">
                    <option value="Boss / Director">Boss / Director</option>
                    <option value="Senior Manager">Senior Manager</option>
                    <option value="Sales Executive">Sales Executive</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Reports To</label>
                  <select value={editing.reports_to_id || ""} onChange={(e) => setEditing({ ...editing, reports_to_id: e.target.value })} className="w-full h-9 rounded-lg border px-2 bg-white dark:bg-slate-950">
                    <option value="">Top Level (None)</option>
                    {salesmen.filter((s) => s._id !== editing._id).map((s) => <option key={String(s._id)} value={String(s._id)}>{s.name} ({s.role_level})</option>)}
                  </select>
                </div>
                <div><label className="font-semibold block mb-1">Phone</label><Input value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></div>
                <div><label className="font-semibold block mb-1">Commission (%)</label><Input type="number" value={editing.commission_rate} onChange={(e) => setEditing({ ...editing, commission_rate: Number(e.target.value) })} /></div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
                <Button type="submit" className="bg-[#0167D6] text-white">Save Changes</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-2.5">
              <h2 className="text-base font-bold">Add Salesperson</h2>
              <button onClick={() => setShowAdd(false)} className="cursor-pointer"><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3 text-xs">
              <div><label className="font-semibold block mb-1">Full Name *</label><Input value={newForm.name} onChange={(e) => setNewForm({ ...newForm, name: e.target.value })} required /></div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-semibold block mb-1">Hierarchy Level</label>
                  <select value={newForm.role_level} onChange={(e) => setNewForm({ ...newForm, role_level: e.target.value as SalesRoleLevel })} className="w-full h-9 rounded-lg border px-2 bg-white dark:bg-slate-950">
                    <option value="Boss / Director">Boss / Director</option>
                    <option value="Senior Manager">Senior Manager</option>
                    <option value="Sales Executive">Sales Executive</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Reports To</label>
                  <select value={newForm.reports_to_id} onChange={(e) => setNewForm({ ...newForm, reports_to_id: e.target.value })} className="w-full h-9 rounded-lg border px-2 bg-white dark:bg-slate-950">
                    <option value="">Top Level</option>
                    {salesmen.map((s) => <option key={String(s._id)} value={String(s._id)}>{s.name}</option>)}
                  </select>
                </div>
                <div><label className="font-semibold block mb-1">Phone</label><Input value={newForm.phone} onChange={(e) => setNewForm({ ...newForm, phone: e.target.value })} /></div>
                <div><label className="font-semibold block mb-1">Email</label><Input value={newForm.email} onChange={(e) => setNewForm({ ...newForm, email: e.target.value })} /></div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
                <Button type="submit" className="bg-[#0167D6] text-white">Add Member</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
