"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import { Megaphone, Plus, Trash2, Pause, Play, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/lib/utils/toast";
import { CrmCampaign, FUNNEL_STAGES, FunnelStageCode } from "@/types/crm";
import { CrmPageHeader } from "@/components/crm/crm-ui";

export default function CrmPromotionalCampaignsPage() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    software_product: "BizPOS / Custom E-Commerce",
    offer_summary: "",
    fashion: "Resell / Upsell Pitch",
    target_stages: ["C3", "UM"] as FunnelStageCode[],
    start_date: new Date().toISOString().slice(0, 10),
    end_date: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    budget: 25000,
    owner_salesman_name: "Rafiqul Hasan",
  });

  const campaignsQuery = useQuery({
    queryKey: queryKeys.crm.campaigns(),
    queryFn: () => apiJson<{ success: boolean; data?: CrmCampaign[] }>("/api/crm/campaigns"),
  });
  const campaigns = campaignsQuery.data?.data ?? [];

  const createMutation = useMutation({
    mutationFn: (body: typeof form) =>
      apiJson("/api/crm/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      toast.success("Promotional campaign launched");
      setShowModal(false);
      setForm((prev) => ({ ...prev, name: "", offer_summary: "" }));
      void queryClient.invalidateQueries({ queryKey: queryKeys.crm.campaigns() });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, status }: { id: unknown; status: string }) =>
      apiJson("/api/crm/campaigns", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: id, status }),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.crm.campaigns() });
    },
  });

  const toggleStage = (code: FunnelStageCode) => {
    setForm((p) => ({
      ...p,
      target_stages: p.target_stages.includes(code)
        ? p.target_stages.filter((s) => s !== code)
        : [...p.target_stages, code],
    }));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(form);
  };

  const toggleStatus = (c: CrmCampaign) => {
    toggleMutation.mutate({ id: c._id, status: c.status === "Active" ? "Paused" : "Active" });
  };

  return (
    <div className="space-y-5 w-full">
      <CrmPageHeader
        icon={Megaphone}
        title="Promotional & Resell Campaigns"
        subtitle="Target Prospect, C0–C3, or Unmatured (UM/UC) customers to win deals, recover dropouts & resell software modules"
        actions={
          <Button onClick={() => setShowModal(true)} className="bg-[#0167D6] hover:bg-blue-700 text-white text-xs font-semibold h-9 px-4 cursor-pointer">
            <Plus className="w-4 h-4 mr-1.5" /> Set Promotional Campaign
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {campaigns.map((c) => {
          const convPct = c.reached_count > 0 ? Math.round((c.converted_count / c.reached_count) * 100) : 0;
          return (
            <Card key={String(c._id)} className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs hover:shadow-md transition-all">
              <CardContent className="p-5 space-y-3.5 text-xs">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">{c.name}</h3>
                      <Badge className={`text-[10px] border-0 ${c.status === "Active" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                        {c.status}
                      </Badge>
                    </div>
                    <p className="text-slate-500 mt-0.5">{c.software_product} · {c.fashion}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7 cursor-pointer" onClick={() => toggleStatus(c)}>
                      {c.status === "Active" ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-slate-400 hover:text-red-600 cursor-pointer"
                      onClick={async () => {
                        await fetch(`/api/crm/campaigns?id=${encodeURIComponent(String(c._id))}`, { method: "DELETE" });
                        void queryClient.invalidateQueries({ queryKey: queryKeys.crm.campaigns() });
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                <p className="text-slate-700 dark:text-slate-300 bg-slate-50/80 dark:bg-slate-950 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                  {c.offer_summary}
                </p>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-slate-400 font-medium">Target Stages:</span>
                  {(c.target_stages || []).map((st) => (
                    <Badge key={st} className="text-[10px] bg-blue-50 text-[#0167D6] border border-blue-100">{st}</Badge>
                  ))}
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-500">Conversion Rate</span>
                    <span className="font-mono font-bold text-emerald-600">{convPct}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(100, convPct)}%` }} />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 font-mono">
                  <div><span className="text-[10px] text-slate-400 block font-sans">Budget</span><strong>৳ {c.budget.toLocaleString("en-IN")}</strong></div>
                  <div><span className="text-[10px] text-slate-400 block font-sans">Reached</span><strong>{c.reached_count}</strong></div>
                  <div><span className="text-[10px] text-slate-400 block font-sans">Converted</span><strong className="text-emerald-600">{c.converted_count}</strong></div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-2.5">
              <h2 className="text-base font-bold">New Promotional Campaign</h2>
              <button onClick={() => setShowModal(false)} className="cursor-pointer"><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div><label className="font-semibold block mb-1">Campaign Name *</label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
              <div><label className="font-semibold block mb-1">Software Product</label><Input value={form.software_product} onChange={(e) => setForm({ ...form, software_product: e.target.value })} /></div>
              <div><label className="font-semibold block mb-1">Offer Summary *</label><Input value={form.offer_summary} onChange={(e) => setForm({ ...form, offer_summary: e.target.value })} required /></div>
              <div>
                <label className="font-semibold block mb-1">Target Funnel Stages</label>
                <div className="flex flex-wrap gap-1.5">
                  {FUNNEL_STAGES.map((st) => (
                    <button
                      key={st.code}
                      type="button"
                      onClick={() => toggleStage(st.code)}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${form.target_stages.includes(st.code) ? "bg-[#0167D6] text-white border-[#0167D6]" : "bg-slate-50 border-slate-200 text-slate-600"}`}
                    >
                      {st.code}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div><label className="font-semibold block mb-1">Budget (৳)</label><Input type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} /></div>
                <div><label className="font-semibold block mb-1">Start Date</label><Input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} /></div>
                <div><label className="font-semibold block mb-1">End Date</label><Input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} /></div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
                <Button type="submit" className="bg-[#0167D6] text-white">Launch Campaign</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
