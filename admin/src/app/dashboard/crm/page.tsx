"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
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
import { toast } from "@/lib/utils/toast";
import { confirmAction } from "@/lib/utils/confirm";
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
import { CrmCustomerTable } from "./CrmCustomerTable";
import { CrmCustomerModals } from "./CrmCustomerModals";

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
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<string>("ALL");
  const [rygFilter, setRygFilter] = useState<string>("ALL");
  const [industryFilter, setIndustryFilter] = useState<string>("ALL");
  const [salesmanFilter, setSalesmanFilter] = useState<string>("ALL");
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

  const customersQuery = useQuery({
    queryKey: queryKeys.crm.customers(),
    queryFn: () =>
      apiJson<{ success: boolean; data?: CrmCustomer[]; nextCustomerCode?: string }>(
        "/api/crm/customers"
      ),
  });
  const salesmenQuery = useQuery({
    queryKey: queryKeys.crm.salesmen(),
    queryFn: () => apiJson<{ success: boolean; data?: CrmSalesman[] }>("/api/crm/salesmen"),
  });
  const meQuery = useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      const res = await fetch("/api/auth/me");
      return res.json() as Promise<{ authenticated?: boolean; user?: { name?: string; email?: string } }>;
    },
  });

  const customers = customersQuery.data?.data ?? [];
  const nextCode = customersQuery.data?.nextCustomerCode ?? "OKB-C-0107";
  const salesmen = salesmenQuery.data?.data ?? [];
  const loggedUser = meQuery.data?.authenticated && meQuery.data.user ? meQuery.data.user : {};
  const loading = customersQuery.isLoading || salesmenQuery.isLoading;

  const loadAll = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.crm.all });
  };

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
    const ok = await confirmAction({
      title: "Delete Customer Profile",
      description: "Are you sure you want to delete this customer profile?",
      confirmLabel: "Delete Customer",
      variant: "danger",
    });
    if (!ok) return;
    await fetch(`/api/crm/customers/${encodeURIComponent(id)}`, { method: "DELETE" });
    toast.warning("Customer deleted");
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
      <CrmCustomerTable
        loading={loading}
        filteredCount={filtered.length}
        pagination={pagination}
        salesmen={salesmen}
        handleRygChange={handleRygChange}
        handleAssignSalesman={handleAssignSalesman}
        handleDelete={handleDelete}
        setCurrentPage={setCurrentPage}
      />

      <CrmCustomerModals
        showCreate={showCreate}
        setShowCreate={setShowCreate}
        nextCode={nextCode}
        loggedUser={loggedUser}
        form={form}
        setForm={setForm}
        MODAL_LEAD_STAGES={MODAL_LEAD_STAGES}
        creating={creating}
        handleCreate={handleCreate}
        showCsvModal={showCsvModal}
        setShowCsvModal={setShowCsvModal}
        handleDownloadDummyCsv={handleDownloadDummyCsv}
        handleCsvFileSelect={handleCsvFileSelect}
        csvRows={csvRows}
        importingCsv={importingCsv}
        handleCsvImportSubmit={handleCsvImportSubmit}
      />
    </div>
  );
}
