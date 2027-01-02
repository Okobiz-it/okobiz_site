"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import { CalendarClock, Plus, Repeat, CheckCircle2, Trash2, MapPin, Video, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/lib/utils/toast";
import { CrmCustomer, CrmMeeting, CrmSalesman, ReengagementFashion } from "@/types/crm";
import { CrmAvatar, CrmPageHeader, CrmPagination, paginateList } from "@/components/crm/crm-ui";

const FASHIONS: ReengagementFashion[] = [
  "WhatsApp Demo",
  "Phone Check-in",
  "On-site Meeting",
  "Resell / Upsell Pitch",
  "AMC / Maintenance Review",
  "Payment Follow-up",
  "Promotional Offer",
  "Email Case Study",
];

export default function CrmMeetingsAndRetouchPage() {
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    customer_id: "",
    salesman_id: "",
    title: "",
    meeting_type: "Software Demo" as CrmMeeting["meeting_type"],
    fashion: "WhatsApp Demo" as ReengagementFashion,
    scheduled_date: new Date().toISOString().slice(0, 10),
    scheduled_time: "11:30",
    location_or_link: "",
  });

  const meetingsQuery = useQuery({
    queryKey: queryKeys.crm.meetings(),
    queryFn: () => apiJson<{ success: boolean; data?: CrmMeeting[] }>("/api/crm/meetings"),
  });
  const customersQuery = useQuery({
    queryKey: queryKeys.crm.customers(),
    queryFn: () => apiJson<{ success: boolean; data?: CrmCustomer[] }>("/api/crm/customers"),
  });
  const salesmenQuery = useQuery({
    queryKey: queryKeys.crm.salesmen(),
    queryFn: () => apiJson<{ success: boolean; data?: CrmSalesman[] }>("/api/crm/salesmen"),
  });

  const meetings = meetingsQuery.data?.data ?? [];
  const customers = customersQuery.data?.data ?? [];
  const salesmen = salesmenQuery.data?.data ?? [];

  useEffect(() => {
    if (!form.customer_id && customers.length > 0) {
      setForm((p) => ({ ...p, customer_id: String(customers[0]._id) }));
    }
  }, [customers, form.customer_id]);

  useEffect(() => {
    if (!form.salesman_id && salesmen.length > 0) {
      setForm((p) => ({ ...p, salesman_id: String(salesmen[0]._id) }));
    }
  }, [salesmen, form.salesman_id]);

  const scheduleMutation = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      apiJson("/api/crm/meetings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      toast.success("Customer meeting scheduled");
      setShowModal(false);
      setForm((prev) => ({ ...prev, title: "", location_or_link: "" }));
      void queryClient.invalidateQueries({ queryKey: queryKeys.crm.meetings() });
    },
  });

  const completeMutation = useMutation({
    mutationFn: (id: unknown) =>
      apiJson("/api/crm/meetings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: id, status: "Completed" }),
      }),
    onSuccess: () => {
      toast.success("Meeting marked completed");
      void queryClient.invalidateQueries({ queryKey: queryKeys.crm.meetings() });
    },
  });

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const cus = customers.find((c) => String(c._id) === form.customer_id);
    const sm = salesmen.find((s) => String(s._id) === form.salesman_id);
    scheduleMutation.mutate({
      ...form,
      customer_name: cus?.customer_name || "",
      company_name: cus?.company_name || "",
      salesman_name: sm?.name || "",
    });
  };

  const handleCompleteMeeting = (m: CrmMeeting) => {
    completeMutation.mutate(m._id);
  };

  const handleQuickRetouch = async (cus: CrmCustomer, fashion: ReengagementFashion) => {
    const res = await fetch(`/api/crm/customers/${encodeURIComponent(String(cus._id))}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        last_contacted_at: new Date().toISOString().slice(0, 10),
        last_contact_fashion: fashion,
        touch_count: (cus.touch_count || 0) + 1,
      }),
    });
    if ((await res.json()).success) {
      toast.success(`Logged "${fashion}" with ${cus.customer_name}`);
      void queryClient.invalidateQueries({ queryKey: queryKeys.crm.all });
    }
  };

  const retouchPagination = useMemo(
    () => paginateList(customers, currentPage, 20),
    [customers, currentPage]
  );

  return (
    <div className="space-y-5 w-full">
      <CrmPageHeader
        icon={CalendarClock}
        title="Customer Meet Schedule & Multi-Fashion Re-touch"
        subtitle="Schedule demos/bookings and continuously re-engage all customers (Prospect → C3 & UM) in a variety of fashions"
        actions={
          <Button onClick={() => setShowModal(true)} className="bg-[#0167D6] hover:bg-blue-700 text-white text-xs font-semibold h-9 px-4 cursor-pointer">
            <Plus className="w-4 h-4 mr-1.5" /> Schedule Customer Meet
          </Button>
        }
      />

      {/* Upcoming Meetings Grid */}
      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs">
        <CardContent className="p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Upcoming &amp; Scheduled Bookings</h2>
          {meetings.length === 0 ? (
            <p className="text-xs text-slate-400">No meetings scheduled.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {meetings.map((m) => (
                <div key={String(m._id)} className="p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-2.5 text-xs hover:border-blue-300 transition">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
                        <div className="text-[10px] font-bold text-[#0167D6]">{m.scheduled_date}</div>
                        <div className="text-[10px] font-mono text-slate-500">{m.scheduled_time}</div>
                      </div>
                      <Badge className={`text-[10px] border-0 ${m.status === "Completed" ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-[#0167D6]"}`}>
                        {m.status}
                      </Badge>
                    </div>
                    <button
                      onClick={async () => {
                        await fetch(`/api/crm/meetings?id=${encodeURIComponent(String(m._id))}`, { method: "DELETE" });
                        void queryClient.invalidateQueries({ queryKey: queryKeys.crm.meetings() });
                      }}
                      className="text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white text-sm">{m.title}</p>
                    <p className="text-slate-600 dark:text-slate-300 mt-0.5">
                      {m.customer_name} {m.company_name ? `(${m.company_name})` : ""} · <span className="text-slate-500">By {m.salesman_name}</span>
                    </p>
                  </div>
                  {m.location_or_link && (
                    <p className="text-[11px] text-[#0167D6] flex items-center gap-1.5 truncate bg-white dark:bg-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800">
                      {m.location_or_link.startsWith("http") ? <Video className="w-3.5 h-3.5 shrink-0" /> : <MapPin className="w-3.5 h-3.5 shrink-0" />}
                      <span className="truncate">{m.location_or_link}</span>
                    </p>
                  )}
                  {m.status === "Scheduled" && (
                    <Button size="sm" variant="outline" onClick={() => handleCompleteMeeting(m)} className="w-full h-8 text-[11px] rounded-lg cursor-pointer bg-white dark:bg-slate-900">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" /> Mark Completed
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Multi-Fashion Re-touch Table */}
      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs overflow-hidden">
        <CardContent className="p-5 space-y-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Repeat className="w-4 h-4 text-[#0167D6]" /> All Customers Re-engagement Queue (Variety of Fashion)
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Approach all customers repeatedly via WhatsApp Demo, Phone Check-in, Resell Pitch, AMC Review &amp; Promotional Offers
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50/80 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase tracking-wider font-bold text-slate-500">
                <tr>
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Stage</th>
                  <th className="py-3 px-3">Last Touch &amp; Fashion</th>
                  <th className="py-3 px-3">Total Touches</th>
                  <th className="py-3 px-3 text-right">Log Touchpoint Fashion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {retouchPagination.pageItems.map((cus) => (
                  <tr key={String(cus._id)} className="hover:bg-blue-50/30 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <CrmAvatar name={cus.customer_name} size="sm" tone="indigo" />
                        <div>
                          <Link href={`/dashboard/crm/customers/${encodeURIComponent(String(cus._id))}`} className="font-bold text-slate-900 dark:text-white hover:text-[#0167D6]">
                            {cus.customer_name}
                          </Link>
                          <div className="text-[10px] text-slate-400">{cus.company_name || cus.industry}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-[#0167D6]">{cus.funnel_stage}</td>
                    <td className="py-3 px-3 text-[11px]">
                      <div className="font-medium text-slate-700 dark:text-slate-300">{cus.last_contacted_at || "Never"}</div>
                      <div className="text-slate-400">{cus.last_contact_fashion || "—"}</div>
                    </td>
                    <td className="py-3 px-3 font-bold font-mono">{cus.touch_count || 0}×</td>
                    <td className="py-3 px-3 text-right">
                      <select
                        defaultValue=""
                        onChange={(e) => {
                          if (e.target.value) {
                            handleQuickRetouch(cus, e.target.value as ReengagementFashion);
                            e.target.value = "";
                          }
                        }}
                        className="h-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 px-2.5 text-[11px] font-medium cursor-pointer"
                      >
                        <option value="">+ Log Touch Fashion...</option>
                        {FASHIONS.map((f) => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <CrmPagination
            currentPage={retouchPagination.currentPage}
            totalPages={retouchPagination.totalPages}
            totalItems={retouchPagination.totalItems}
            startIndex={retouchPagination.startIndex}
            endIndex={retouchPagination.endIndex}
            onPageChange={setCurrentPage}
          />
        </CardContent>
      </Card>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-2.5">
              <h2 className="text-base font-bold">Schedule Customer Meet</h2>
              <button onClick={() => setShowModal(false)} className="cursor-pointer"><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSchedule} className="space-y-3 text-xs">
              <div><label className="font-semibold block mb-1">Customer *</label><select value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })} className="w-full h-9 rounded-lg border px-2 bg-white dark:bg-slate-950">{customers.map((c) => <option key={String(c._id)} value={String(c._id)}>{c.customer_name} ({c.funnel_stage})</option>)}</select></div>
              <div><label className="font-semibold block mb-1">Assigned Salesman *</label><select value={form.salesman_id} onChange={(e) => setForm({ ...form, salesman_id: e.target.value })} className="w-full h-9 rounded-lg border px-2 bg-white dark:bg-slate-950">{salesmen.map((s) => <option key={String(s._id)} value={String(s._id)}>{s.name}</option>)}</select></div>
              <div><label className="font-semibold block mb-1">Meeting Title *</label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="e.g. Live ERP Software Demo" /></div>
              <div className="grid grid-cols-2 gap-2.5">
                <div><label className="font-semibold block mb-1">Date</label><Input type="date" value={form.scheduled_date} onChange={(e) => setForm({ ...form, scheduled_date: e.target.value })} required /></div>
                <div><label className="font-semibold block mb-1">Time</label><Input type="time" value={form.scheduled_time} onChange={(e) => setForm({ ...form, scheduled_time: e.target.value })} required /></div>
              </div>
              <div><label className="font-semibold block mb-1">Location or Google Meet Link</label><Input value={form.location_or_link} onChange={(e) => setForm({ ...form, location_or_link: e.target.value })} placeholder="https://meet.google.com/... or Dhaka Office" /></div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
                <Button type="submit" className="bg-[#0167D6] text-white">Schedule Meet</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
