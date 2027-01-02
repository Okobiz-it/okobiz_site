"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import { Bot, Play, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/lib/utils/toast";
import { CrmAutomationJob } from "@/types/crm";
import { CrmPageHeader } from "@/components/crm/crm-ui";

const CATEGORIES: ("ALL" | CrmAutomationJob["category"])[] = [
  "ALL",
  "Lead Management",
  "Sales",
  "Client & Project Management",
  "Finance",
  "Customer Support & Retention",
];

export default function CrmSalesMachineAutomationsPage() {
  const queryClient = useQueryClient();
  const [selectedCat, setSelectedCat] = useState<"ALL" | CrmAutomationJob["category"]>("ALL");
  const [runningJob, setRunningJob] = useState<number | null>(null);

  const jobsQuery = useQuery({
    queryKey: queryKeys.crm.automations(),
    queryFn: () => apiJson<{ success: boolean; data?: CrmAutomationJob[] }>("/api/crm/automations"),
  });
  const jobs = jobsQuery.data?.data ?? [];

  const toggleMutation = useMutation({
    mutationFn: (job: CrmAutomationJob) =>
      apiJson("/api/crm/automations", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: job._id, is_enabled: !job.is_enabled }),
      }),
    onSuccess: (_data, job) => {
      toast.success(`Job #${job.job_number} ${!job.is_enabled ? "enabled" : "paused"}`);
      void queryClient.invalidateQueries({ queryKey: queryKeys.crm.automations() });
    },
  });

  const runMutation = useMutation({
    mutationFn: (jobNumber: number) =>
      apiJson<{ success: boolean; summary?: string }>("/api/crm/automations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job_number: jobNumber }),
      }),
    onMutate: (jobNumber) => {
      setRunningJob(jobNumber);
    },
    onSuccess: (data, jobNumber) => {
      toast.success(data.summary || `Executed Job #${jobNumber}`);
      void queryClient.invalidateQueries({ queryKey: queryKeys.crm.automations() });
    },
    onSettled: () => {
      setRunningJob(null);
    },
  });

  const toggleJob = (job: CrmAutomationJob) => {
    toggleMutation.mutate(job);
  };

  const runJobNow = (job: CrmAutomationJob) => {
    runMutation.mutate(job.job_number);
  };

  const visibleJobs = jobs.filter((j) => selectedCat === "ALL" || j.category === selectedCat);

  return (
    <div className="space-y-5 w-full">
      <CrmPageHeader
        icon={Bot}
        title="Sales Machine — 15 Automated CRM Jobs"
        subtitle="Self-running workflows across Lead Management, Sales, Onboarding, Finance (R/Y/G), and Retention"
      />

      {/* Category Pills */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {CATEGORIES.map((cat) => {
          const active = selectedCat === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                active
                  ? "bg-[#0167D6] text-white shadow-xs"
                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50"
              }`}
            >
              {cat === "ALL" ? `All Workflows (${jobs.length})` : cat}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleJobs.map((job) => (
          <Card key={job.job_number} className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs hover:shadow-md transition-all">
            <CardContent className="p-4 space-y-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <Badge className="bg-blue-50 text-[#0167D6] border border-blue-100 font-mono text-[10px]">#{job.job_number}</Badge>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{job.category}</span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">{job.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => toggleJob(job)}
                  aria-label="Toggle automation"
                  className={`w-10 h-5 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                    job.is_enabled ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${job.is_enabled ? "translate-x-5" : "translate-x-0"}`} />
                </button>
              </div>

              <div className="space-y-1.5 bg-slate-50/80 dark:bg-slate-950 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800">
                <p className="text-[11px] text-slate-500"><strong className="text-slate-700 dark:text-slate-300">When:</strong> {job.trigger_description}</p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 flex items-start gap-1">
                  <ArrowRight className="w-3 h-3 text-[#0167D6] shrink-0 mt-0.5" />
                  <span>{job.action_description}</span>
                </p>
              </div>

              {job.last_run_summary && (
                <div className="text-[10px] bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900 px-2.5 py-1.5 rounded-lg text-emerald-700 dark:text-emerald-300">
                  {job.last_run_summary}
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[10px] font-mono text-slate-400">Runs: {job.run_count}</span>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!job.is_enabled || runningJob === job.job_number}
                  onClick={() => runJobNow(job)}
                  className="h-7 rounded-lg text-[11px] font-semibold cursor-pointer"
                >
                  <Play className="w-3 h-3 mr-1 text-[#0167D6]" /> {runningJob === job.job_number ? "Running..." : "Run Now"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
