"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Users,
  Plus,
  Search,
  RefreshCw,
  Edit,
  Trash2,
  Building2,
  Coins,
  CheckCircle2,
  TrendingUp,
  Upload,
  Download,
  AlertTriangle,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/lib/toast";
import {
  CrmCustomer,
  CrmSalesman,
  FUNNEL_STAGES,
  FunnelStageCode,
  IndustryType,
  PAYMENT_RYG_META,
  PaymentLikelihoodRYG,
} from "@/types/crm";
import { CrmAvatar, CrmPageHeader, CrmPagination, paginateList, STAGE_ACCENTS } from "@/components/crm/crm-ui";

const MODAL_LEAD_STAGES: { code: FunnelStageCode; label: string }[] = [
  { code: "Suspect", label: "Suspect" },
  { code: "Prospect", label: "Prospect" },
  { code: "C0", label: "C0 — Talked, Not Confirmed" },
  { code: "C1", label: "C1 — Deal Accepted (৳0 Paid)" },
  { code: "C2", label: "C2 — Advance Paid" },
  { code: "C3", label: "C3 — Job Finished & Paid" },
  { code: "Lost", label: "Lost" },
  { code: "Fraud", label: "Fraud" },
];

const INDUSTRIES: IndustryType[] = [
  "Software & SaaS",
  "Retail & E-commerce",
  "Manufacturing & Distribution",
  "Real Estate",
  "Healthcare",
  "Education",
  "Hospitality & Tourism",
  "Automotive",
  "Banking & Financial Services",
  "Corporate & Other",
];

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export default function CrmCustomerProfilingPage() {
  const [customers, setCustomers] = useState<CrmCustomer[]>([]);
  const [salesmen, setSalesmen] = useState<CrmSalesman[]>([]);
  const [loggedUser, setLoggedUser] = useState<{ name?: string; email?: string }>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<string>("ALL");
  const [rygFilter, setRygFilter] = useState<string>("ALL");
  const [industryFilter, setIndustryFilter] = useState<string>("ALL");
  const [salesmanFilter, setSalesmanFilter] = useState<string>("ALL");
  const [nextCode, setNextCode] = useState("OKB-C-0107");
  const [currentPage, setCurrentPage] = useState(1);

  // Add Customer Modal (Bare minimum fields only)
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    address: "",
    city: "",
    phone: "",
    email: "",
    lead_stage: "Suspect" as FunnelStageCode,
    requirements: "",
  });

  // CSV Import Modal
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [csvRows, setCsvRows] = useState<
    { full_name: string; address: string; city: string; phone: string; email: string; lead_stage: string }[]
  >([]);
  const [importingCsv, setImportingCsv] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [cRes, sRes, meRes] = await Promise.all([
        fetch("/api/crm/customers"),
        fetch("/api/crm/salesmen"),
        fetch("/api/auth/me"),
      ]);
      const [cData, sData, meData] = await Promise.all([cRes.json(), sRes.json(), meRes.json()]);
      if (cData.success) {
        setCustomers(cData.data || []);
        if (cData.nextCustomerCode) setNextCode(cData.nextCustomerCode);
      }
      if (sData.success) setSalesmen(sData.data || []);
      if (meData.authenticated && meData.user) setLoggedUser(meData.user);
    } catch {
      toast.error("Failed to load CRM data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      if (stageFilter !== "ALL" && c.funnel_stage !== stageFilter) return false;
      if (rygFilter !== "ALL" && c.payment_tier_ryg !== rygFilter) return false;
      if (industryFilter !== "ALL" && c.industry !== industryFilter) return false;
      if (salesmanFilter !== "ALL" && c.assigned_salesman_id !== salesmanFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = [
          c.customer_code,
          c.customer_name,
          c.company_name,
          c.phone,
          c.email,
          c.city,
          c.address,
          c.industry,
          c.software_interest,
          c.assigned_salesman_name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [customers, stageFilter, rygFilter, industryFilter, salesmanFilter, search]);

  const pagination = useMemo(() => paginateList(filtered, currentPage, 20), [filtered, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [stageFilter, rygFilter, industryFilter, salesmanFilter, search]);

  const stats = useMemo(() => {
    const dealTotal = customers.reduce((s, c) => s + (Number(c.deal_value) || 0), 0);
    const dueTotal = customers.reduce((s, c) => s + (Number(c.due_amount) || 0), 0);
    const c3Count = customers.filter((c) => c.funnel_stage === "C3").length;
    const greenCount = customers.filter((c) => c.payment_tier_ryg === "G").length;
    return { total: customers.length, c3Count, greenCount, dealTotal, dueTotal };
  }, [customers]);

  const handleAssignSalesman = async (customer: CrmCustomer, salesmanId: string) => {
    const sm = salesmen.find((s) => String(s._id) === salesmanId);
    const res = await fetch(`/api/crm/customers/${encodeURIComponent(String(customer._id))}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        assigned_salesman_id: salesmanId,
        assigned_salesman_name: sm?.name || "Unassigned",
      }),
    });
    if ((await res.json()).success) {
      toast.success(`Assigned to ${sm?.name || "Unassigned"}`);
      loadAll();
    }
  };

  const handleRygChange = async (customer: CrmCustomer, ryg: PaymentLikelihoodRYG) => {
    const res = await fetch(`/api/crm/customers/${encodeURIComponent(String(customer._id))}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payment_tier_ryg: ryg }),
    });
    if ((await res.json()).success) {
      toast.success(`${customer.customer_name} marked ${PAYMENT_RYG_META[ryg].label}`);
      loadAll();
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/crm/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_code: nextCode,
          customer_name: form.full_name.trim(),
          address: form.address.trim(),
          city: form.city.trim() || "Dhaka",
          phone: form.phone.trim(),
          whatsapp: form.phone.trim(),
          email: form.email.trim(),
          funnel_stage: form.lead_stage,
          software_interest: form.requirements.trim() || "Custom Software",
          requirements_notes: form.requirements.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Customer entry created & assigned to you");
        setShowCreate(false);
        setForm({ full_name: "", address: "", city: "", phone: "", email: "", lead_stage: "Suspect", requirements: "" });
        loadAll();
      } else {
        toast.error(data.message || "Failed to add customer");
      }
    } finally {
      setCreating(false);
    }
  };

  const handleDownloadDummyCsv = () => {
    const headers = "Full Name,Address,City,Phone Number,Email,Lead Stage";
    const sample1 = '"Rahim Uddin","House 12, Road 5, Dhanmondi","Dhaka","01711223344","rahim@example.com","Suspect"';
    const sample2 = '"Sadia Akter","GEC Circle, Nasirabad","Chattogram","01812345678","sadia@example.com","Prospect"';
    const csvContent = `${headers}\n${sample1}\n${sample2}\n`;
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "crm_customers_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCsvFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length < 2) {
        toast.error("CSV must contain headers and at least one customer row");
        return;
      }
      const parsed = lines.slice(1).map((line) => {
        const cols = parseCsvLine(line);
        return {
          full_name: cols[0] || "",
          address: cols[1] || "",
          city: cols[2] || "Dhaka",
          phone: cols[3] || "",
          email: cols[4] || "",
          lead_stage: cols[5] || "Suspect",
        };
      }).filter((r) => r.full_name);
      setCsvRows(parsed);
    };
    reader.readAsText(file);
  };

  const handleCsvImportSubmit = async () => {
    if (csvRows.length === 0) return;
    setImportingCsv(true);
    try {
      const res = await fetch("/api/crm/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bulk_csv_rows: csvRows }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message);
        setShowCsvModal(false);
        setCsvRows([]);
        loadAll();
      } else {
        toast.error(data.message || "CSV import failed");
      }
    } finally {
      setImportingCsv(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this customer profile?")) return;
    await fetch(`/api/crm/customers/${encodeURIComponent(id)}`, { method: "DELETE" });
    toast.success("Customer deleted");
    loadAll();
  };

  return (
    <div className="space-y-5 w-full">
      <CrmPageHeader
        icon={Users}
        title="Customer Profiling & Directory"
        subtitle="Create customer profiles, prevent duplicates, import via CSV & assign lead ownership"
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setCsvRows([]);
                setShowCsvModal(true);
              }}
              className="border-slate-200 dark:border-slate-700 text-xs font-semibold h-9 px-3.5 cursor-pointer"
            >
              <Upload className="w-4 h-4 mr-1.5 text-[#0167D6]" /> Import with CSV
            </Button>
            <Button
              onClick={() => setShowCreate(true)}
              className="bg-[#0167D6] hover:bg-blue-700 text-white text-xs font-semibold h-9 px-4 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4 mr-1.5" /> Add Customer Profile
            </Button>
          </>
        }
      />

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Profiles</p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{stats.total}</h3>
              <p className="text-[11px] text-emerald-600 font-medium mt-0.5">{stats.c3Count} C3 Finished &amp; Paid</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-[#0167D6] flex items-center justify-center"><Users className="w-5 h-5" /></div>
          </CardContent>
        </Card>
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Definite Payers (G)</p>
              <h3 className="text-2xl font-bold text-emerald-600 mt-1">{stats.greenCount}</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Scheduled this month</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center"><CheckCircle2 className="w-5 h-5" /></div>
          </CardContent>
        </Card>
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Deal Value</p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1 font-mono">৳ {stats.dealTotal.toLocaleString("en-IN")}</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Across profiles</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 flex items-center justify-center"><TrendingUp className="w-5 h-5" /></div>
          </CardContent>
        </Card>
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Due Receivable</p>
              <h3 className="text-xl font-bold text-amber-600 mt-1 font-mono">৳ {stats.dueTotal.toLocaleString("en-IN")}</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Pending collection</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 flex items-center justify-center"><Coins className="w-5 h-5" /></div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Toolbar */}
      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
        <CardContent className="p-3.5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by code, full name, phone, email, city, or requirements..."
              className="pl-9 h-9 text-xs bg-slate-50/70 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 text-xs font-medium">
              <option value="ALL">All Stages</option>
              {FUNNEL_STAGES.map((st) => <option key={st.code} value={st.code}>{st.shortTitle}</option>)}
            </select>
            <select value={rygFilter} onChange={(e) => setRygFilter(e.target.value)} className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 text-xs font-medium">
              <option value="ALL">All R/Y/G</option>
              <option value="G">G · Definite This Month</option>
              <option value="Y">Y · Uncertain</option>
              <option value="R">R · Cannot Pay</option>
            </select>
            <select value={industryFilter} onChange={(e) => setIndustryFilter(e.target.value)} className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 text-xs font-medium">
              <option value="ALL">All Industries</option>
              {INDUSTRIES.map((ind) => <option key={ind} value={ind}>{ind}</option>)}
            </select>
            <select value={salesmanFilter} onChange={(e) => setSalesmanFilter(e.target.value)} className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 text-xs font-medium">
              <option value="ALL">All Salespersons</option>
              {salesmen.map((sm) => <option key={String(sm._id)} value={String(sm._id)}>{sm.name}</option>)}
            </select>
            <Button variant="outline" size="icon" className="h-9 w-9 rounded-lg cursor-pointer" onClick={loadAll} title="Refresh">
              <RefreshCw className="w-4 h-4 text-slate-500" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Directory Table */}
      <Card className="border border-slate-200/90 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-2xs rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50/80 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase font-bold text-[10px] tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Customer &amp; Contact</th>
                <th className="py-3.5 px-4">Industry &amp; Requirements</th>
                <th className="py-3.5 px-4">Lead Stage</th>
                <th className="py-3.5 px-4">Monthly R/Y/G</th>
                <th className="py-3.5 px-4">Original Owner</th>
                <th className="py-3.5 px-4 text-right">Financial Progress</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {loading ? (
                <tr><td colSpan={7} className="py-12 text-center text-slate-500">Loading customer profiles...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-slate-500">No customers matched your criteria.</td></tr>
              ) : (
                pagination.pageItems.map((c) => {
                  const id = String(c._id || c.customer_code);
                  const stageMeta = FUNNEL_STAGES.find((s) => s.code === c.funnel_stage) || FUNNEL_STAGES[0];
                  const accent = STAGE_ACCENTS[c.funnel_stage || "Suspect"];
                  const rygMeta = PAYMENT_RYG_META[c.payment_tier_ryg || "Y"];
                  const pctPaid = c.deal_value > 0 ? Math.min(100, Math.round((c.paid_amount / c.deal_value) * 100)) : 0;

                  return (
                    <tr key={id} className="hover:bg-blue-50/30 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <CrmAvatar name={c.customer_name} size="md" tone="blue" />
                          <div className="min-w-0">
                            <Link href={`/dashboard/crm/customers/${encodeURIComponent(id)}`} className="font-bold text-slate-900 dark:text-white hover:text-[#0167D6] block truncate">
                              {c.customer_name}
                            </Link>
                            <div className="text-[11px] text-slate-500 flex items-center gap-1.5 truncate">
                              <span className="font-mono text-[#0167D6] font-semibold">{c.customer_code}</span>
                              <span>·</span>
                              <span>{c.phone}</span>
                              {c.city && <><span>·</span><span>{c.city}</span></>}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate max-w-[165px]">{c.industry}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate max-w-[190px] mt-0.5">{c.software_interest || "—"}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${accent.pill}`}>
                          {stageMeta.shortTitle}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={c.payment_tier_ryg || "Y"}
                          onChange={(e) => handleRygChange(c, e.target.value as PaymentLikelihoodRYG)}
                          className={`h-7 rounded-full border px-2.5 text-[11px] font-semibold cursor-pointer outline-hidden ${rygMeta.badgeClass}`}
                        >
                          <option value="G">G · Definite</option>
                          <option value="Y">Y · Uncertain</option>
                          <option value="R">R · Can&apos;t Pay</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={c.assigned_salesman_id || ""}
                          onChange={(e) => handleAssignSalesman(c, e.target.value)}
                          className="h-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 px-2.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 max-w-[160px] cursor-pointer"
                        >
                          <option value="">{c.assigned_salesman_name || "Unassigned"}</option>
                          {salesmen.map((sm) => (
                            <option key={String(sm._id)} value={String(sm._id)}>{sm.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono min-w-[140px]">
                        <div className="font-bold text-slate-900 dark:text-white">৳ {(c.deal_value || 0).toLocaleString("en-IN")}</div>
                        <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden my-1">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pctPaid}%` }} />
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {c.due_amount > 0 ? <span className="text-amber-600 font-semibold">Due: ৳ {c.due_amount.toLocaleString("en-IN")}</span> : <span className="text-emerald-600 font-semibold">Cleared</span>}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/dashboard/crm/customers/${encodeURIComponent(id)}`} title="Edit Customer & Add Opportunity">
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-slate-500 hover:text-[#0167D6] hover:bg-blue-50 cursor-pointer">
                              <Edit className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer" onClick={() => handleDelete(id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <CrmPagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          startIndex={pagination.startIndex}
          endIndex={pagination.endIndex}
          onPageChange={setCurrentPage}
        />
      </Card>

      {/* Bare-Minimum Add Customer Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Add Customer Profile</h2>
                <p className="text-[11px] text-slate-500">
                  <span className="font-mono text-[#0167D6] font-semibold">{nextCode}</span> · Auto-assigned to{" "}
                  <strong>{loggedUser.name || "Logged-in Salesperson"}</strong>
                </p>
              </div>
              <button onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="font-semibold block mb-1">Full Name *</label>
                  <Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="e.g. Tariqul Islam" required />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-semibold block mb-1">Address</label>
                  <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="House, Road, Area" />
                </div>
                <div>
                  <label className="font-semibold block mb-1">City</label>
                  <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Dhaka" />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Phone Number *</label>
                  <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="017XXXXXXXX" required />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Email</label>
                  <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="client@example.com" />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Lead Stage</label>
                  <select
                    value={form.lead_stage}
                    onChange={(e) => setForm({ ...form, lead_stage: e.target.value as FunnelStageCode })}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 bg-white dark:bg-slate-950"
                  >
                    {MODAL_LEAD_STAGES.map((st) => (
                      <option key={st.code} value={st.code}>{st.label}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="font-semibold block mb-1">Project / Requirements <span className="text-slate-400 font-normal">(Optional)</span></label>
                  <textarea
                    rows={2}
                    value={form.requirements}
                    onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                    placeholder="Project name or software requirements..."
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 bg-white dark:bg-slate-950"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
                <Button type="submit" disabled={creating} className="bg-[#0167D6] text-white">
                  {creating ? "Checking & Saving..." : "Save Profile"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import with CSV Modal */}
      {showCsvModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Import Customers with CSV</h2>
                <p className="text-[11px] text-slate-500">Columns: Full Name, Address, City, Phone Number, Email, Lead Stage</p>
              </div>
              <button onClick={() => setShowCsvModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-bold text-slate-800 dark:text-slate-200">1. Download Dummy CSV Template</p>
                <p className="text-[11px] text-slate-500">Paste your customer rows into this template before uploading</p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={handleDownloadDummyCsv} className="h-8 text-xs shrink-0 cursor-pointer">
                <Download className="w-3.5 h-3.5 mr-1.5 text-[#0167D6]" /> Dummy CSV
              </Button>
            </div>

            <div className="space-y-2 text-xs">
              <label className="font-semibold block">2. Upload Filled CSV File</label>
              <Input type="file" accept=".csv,text/csv" onChange={handleCsvFileSelect} className="cursor-pointer" />
              {csvRows.length > 0 && (
                <p className="text-emerald-600 font-semibold">
                  Ready to import {csvRows.length} row(s). Duplicates will be automatically skipped.
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button type="button" variant="outline" onClick={() => setShowCsvModal(false)}>Cancel</Button>
              <Button
                type="button"
                disabled={csvRows.length === 0 || importingCsv}
                onClick={handleCsvImportSubmit}
                className="bg-[#0167D6] text-white"
              >
                {importingCsv ? "Importing..." : `Import ${csvRows.length || ""} Customers`}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
