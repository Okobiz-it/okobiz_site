"use client";

import React, { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import { ArrowLeft, Save, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/lib/utils/toast";
import {
  CrmCustomer,
  FUNNEL_STAGES,
  FunnelStageCode,
} from "@/types/crm";
import { CrmAvatar, RygPill, STAGE_ACCENTS } from "@/components/crm/crm-ui";

const LEAD_STAGE_OPTIONS: { code: FunnelStageCode; label: string }[] = [
  { code: "Suspect", label: "Suspect" },
  { code: "Prospect", label: "Prospect" },
  { code: "C0", label: "C0 — Talked" },
  { code: "C1", label: "C1 — Accepted" },
  { code: "C2", label: "C2 — Advance Paid" },
  { code: "C3", label: "C3 — Finished & Paid" },
  { code: "Lost", label: "Lost" },
  { code: "Fraud", label: "Fraud" },
  { code: "UM", label: "UM / UC — Unmatured" },
];

export default function CustomerBasicProfilePage({ id: initialId }: { id?: string } = {}) {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const id = initialId || String(params?.id || "");

  const [customer, setCustomer] = useState<CrmCustomer | null>(null);

  const customerQuery = useQuery({
    queryKey: queryKeys.crm.customer(id),
    queryFn: () =>
      apiJson<{ success: boolean; data: CrmCustomer }>(
        `/api/crm/customers/${encodeURIComponent(id)}`
      ),
    enabled: Boolean(id),
  });

  useEffect(() => {
    if (customerQuery.data?.data) {
      setCustomer(customerQuery.data.data);
    }
  }, [customerQuery.data]);

  const loading = customerQuery.isLoading;

  const saveMutation = useMutation({
    mutationFn: (body: CrmCustomer) =>
      apiJson<{ success: boolean; data: CrmCustomer }>(
        `/api/crm/customers/${encodeURIComponent(id)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      ),
    onSuccess: (data) => {
      toast.success("Customer profile saved");
      setCustomer(data.data);
      void queryClient.invalidateQueries({ queryKey: queryKeys.crm.all });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to save customer profile");
    },
  });
  const saving = saveMutation.isPending;

  const basicAddressValue =
    customer?.address || customer?.addresses?.[0]?.address_line_1 || "";
  const basicCityValue =
    customer?.city || customer?.addresses?.[0]?.city || "";

  const updateAddress = (value: string) => {
    if (!customer) return;
    const existing =
      customer.addresses && customer.addresses.length > 0
        ? [...customer.addresses]
        : [];
    if (existing.length > 0) {
      existing[0] = { ...existing[0], address_line_1: value };
    }
    setCustomer({ ...customer, address: value, addresses: existing });
  };

  const updateCity = (value: string) => {
    if (!customer) return;
    const existing =
      customer.addresses && customer.addresses.length > 0
        ? [...customer.addresses]
        : [];
    if (existing.length > 0) {
      existing[0] = { ...existing[0], city: value, district: existing[0].district || value };
    }
    setCustomer({ ...customer, city: value, addresses: existing });
  };

  const handleSave = () => {
    if (!customer) return;
    saveMutation.mutate(customer);
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-xs text-slate-500">
        Loading Customer Profile...
      </div>
    );
  }
  if (!customer) {
    return (
      <div className="p-8 text-center text-xs text-red-500">
        Customer not found.
      </div>
    );
  }

  const stageMeta =
    FUNNEL_STAGES.find((s) => s.code === customer.funnel_stage) || FUNNEL_STAGES[0];
  const stageAccent =
    STAGE_ACCENTS[customer.funnel_stage || "Prospect"] || STAGE_ACCENTS.Prospect;

  return (
    <div className="space-y-5 w-full">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/dashboard/crm")}
          className="text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Customer Profiling
        </Button>
        <Button
          onClick={handleSave}
          disabled={saving}
          className="bg-[#0167D6] hover:bg-blue-700 text-white text-xs font-semibold h-9 px-4 shadow-xs cursor-pointer"
        >
          <Save className="w-4 h-4 mr-1.5" />{" "}
          {saving ? "Saving..." : "Save Profile Updates"}
        </Button>
      </div>

      {/* Header Card */}
      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs rounded-xl">
        <CardContent className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <CrmAvatar name={customer.customer_name} size="lg" tone="blue" />
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-xs font-bold text-[#0167D6] bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded">
                  {customer.customer_code}
                </span>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${stageAccent.pill}`}
                >
                  {stageMeta.shortTitle}
                </span>
                <RygPill code={customer.payment_tier_ryg} />
                <Badge className="text-[10px] bg-slate-100 text-slate-700 border-0">
                  {customer.customer_tier}
                </Badge>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                {customer.customer_name}
              </h1>
              <p className="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
                {customer.software_interest && (
                  <>
                    <span>Project: <strong className="text-slate-700 dark:text-slate-300">{customer.software_interest}</strong></span>
                    <span>·</span>
                  </>
                )}
                <span className="inline-flex items-center gap-1">
                  <Lock className="w-3 h-3 text-slate-400" />
                  Lead Owner:{" "}
                  <strong className="text-slate-700 dark:text-slate-300">
                    {customer.assigned_salesman_name}
                  </strong>
                </span>
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Basic Informations Only */}
      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs">
        <CardContent className="p-5 space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h2 className="font-bold text-sm text-slate-900 dark:text-white">
                Basic Informations
              </h2>
              <p className="text-[11px] text-slate-500">
                Customer &amp; project entry details for this lead.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300">
              <Lock className="w-3 h-3 text-slate-400" />
              <span>Lead Owner:</span>
              <strong className="text-slate-900 dark:text-white">
                {customer.assigned_salesman_name}
              </strong>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <Input
                value={customer.customer_name}
                onChange={(e) =>
                  setCustomer({ ...customer, customer_name: e.target.value })
                }
                placeholder="Customer full name"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <Input
                value={customer.phone}
                onChange={(e) =>
                  setCustomer({ ...customer, phone: e.target.value })
                }
                placeholder="017XXXXXXXX"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Email
              </label>
              <Input
                type="email"
                value={customer.email || ""}
                onChange={(e) =>
                  setCustomer({ ...customer, email: e.target.value })
                }
                placeholder="email@company.com"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Address
              </label>
              <Input
                value={basicAddressValue}
                onChange={(e) => updateAddress(e.target.value)}
                placeholder="House / Road / Area"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                City
              </label>
              <Input
                value={basicCityValue}
                onChange={(e) => updateCity(e.target.value)}
                placeholder="Dhaka"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Lead Stage
              </label>
              <select
                value={customer.funnel_stage}
                onChange={(e) =>
                  setCustomer({
                    ...customer,
                    funnel_stage: e.target.value as FunnelStageCode,
                  })
                }
                className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 bg-white dark:bg-slate-950"
              >
                {LEAD_STAGE_OPTIONS.map((st) => (
                  <option key={st.code} value={st.code}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Project / Requirements <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <textarea
                rows={3}
                value={customer.software_interest || ""}
                onChange={(e) =>
                  setCustomer({ ...customer, software_interest: e.target.value })
                }
                placeholder="Project name or software requirements (optional)..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 bg-white dark:bg-slate-950"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
