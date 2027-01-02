"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import {
  FolderKanban,
  Calendar,
  Users,
  GitBranch,
  CheckCircle2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/lib/utils/toast";
import {
  CrmProject,
  PROJECT_DELIVERY_STAGES,
  ProjectDeliveryStage,
} from "@/types/crm";
import {
  CrmAvatar,
  CrmPageHeader,
  CrmPagination,
  paginateList,
} from "@/components/crm/crm-ui";

function getDeliveryStageBadgeClass(stage: ProjectDeliveryStage): string {
  switch (stage) {
    case "Kickoff & Onboarding":
      return "bg-sky-50 text-sky-700 border-sky-200";
    case "UI/UX & Architecture":
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
    case "Development":
      return "bg-blue-50 text-[#0167D6] border-blue-200";
    case "QA & Testing":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Deployed / Live":
      return "bg-teal-50 text-teal-700 border-teal-200";
    case "Completed":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export default function CrmProjectsDeliveryPage() {
  const queryClient = useQueryClient();
  const [stageFilter, setStageFilter] = useState<ProjectDeliveryStage | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const projectsQuery = useQuery({
    queryKey: queryKeys.crm.projects(),
    queryFn: () => apiJson<{ success: boolean; data?: CrmProject[] }>("/api/crm/projects"),
  });
  const projects = projectsQuery.data?.data ?? [];
  const loading = projectsQuery.isLoading;

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (stageFilter !== "ALL" && p.delivery_stage !== stageFilter) return false;
      if (q) {
        const hay = `${p.project_code} ${p.project_name} ${p.customer_name} ${p.opportunity_code} ${p.assigned_team}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [projects, stageFilter, searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [stageFilter, searchQuery]);

  const pagination = useMemo(
    () => paginateList(filteredProjects, currentPage, 20),
    [filteredProjects, currentPage]
  );

  const updateProjectMutation = useMutation({
    mutationFn: ({
      project,
      updates,
    }: {
      project: CrmProject;
      updates: Partial<
        Pick<CrmProject, "delivery_stage" | "assigned_team" | "target_delivery_date" | "notes">
      >;
    }) =>
      apiJson("/api/crm/projects", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: project._id || project.id, ...updates }),
      }),
    onSuccess: (_data, { project }) => {
      toast.success(`Project "${project.project_name}" updated`);
      void queryClient.invalidateQueries({ queryKey: queryKeys.crm.projects() });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to update project");
    },
  });

  const updateProject = (
    project: CrmProject,
    updates: Partial<
      Pick<CrmProject, "delivery_stage" | "assigned_team" | "target_delivery_date" | "notes">
    >
  ) => {
    updateProjectMutation.mutate({ project, updates });
  };

  const totalProjectValue = useMemo(
    () => projects.reduce((acc, p) => acc + Number(p.project_value || 0), 0),
    [projects]
  );

  const completedCount = useMemo(
    () => projects.filter((p) => p.delivery_stage === "Completed").length,
    [projects]
  );

  return (
    <div className="space-y-5 w-full">
      <CrmPageHeader
        icon={FolderKanban}
        title="Projects (Delivery)"
        subtitle="Delivery projects automatically created when Sales Pipeline opportunities reach Closed Won. Delivery stages stay strictly separated from sales stages."
        actions={
          <Link href="/dashboard/crm/funnels">
            <Badge className="h-9 px-3.5 text-xs bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 cursor-pointer flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5 text-[#0167D6]" /> Back to Sales Pipeline
            </Badge>
          </Link>
        }
      />

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Active Delivery Projects
              </div>
              <div className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                {projects.length}
              </div>
            </div>
            <FolderKanban className="w-5 h-5 text-[#0167D6]" />
          </CardContent>
        </Card>
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Total Won Project Value
              </div>
              <div className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                ৳ {totalProjectValue.toLocaleString("en-IN")}
              </div>
            </div>
            <Users className="w-5 h-5 text-indigo-600" />
          </CardContent>
        </Card>
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Completed Projects
              </div>
              <div className="text-xl font-bold font-mono text-emerald-600 mt-0.5">
                {completedCount}
              </div>
            </div>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </CardContent>
        </Card>
      </div>

      {/* Delivery Stage Filter Strip + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setStageFilter("ALL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              stageFilter === "ALL"
                ? "bg-[#0167D6] text-white shadow-xs"
                : "bg-white dark:bg-slate-900 text-slate-600 border border-slate-200 dark:border-slate-800 hover:bg-slate-50"
            }`}
          >
            All Stages ({projects.length})
          </button>
          {PROJECT_DELIVERY_STAGES.map((st) => {
            const count = projects.filter((p) => p.delivery_stage === st).length;
            const active = stageFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStageFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? "bg-[#0167D6] text-white shadow-xs"
                    : "bg-white dark:bg-slate-900 text-slate-600 border border-slate-200 dark:border-slate-800 hover:bg-slate-50"
                }`}
              >
                <span>{st}</span>
                <span
                  className={`px-1.5 rounded text-[10px] font-bold ${
                    active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search project, customer, team..."
          className="sm:w-64 h-9 text-xs bg-white dark:bg-slate-900"
        />
      </div>

      {/* Projects Table */}
      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50/90 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4">Project &amp; Source Opp</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Delivery Stage</th>
                <th className="py-3 px-3">Assigned Team</th>
                <th className="py-3 px-3">Sales Owner</th>
                <th className="py-3 px-3 text-right">Value</th>
                <th className="py-3 px-4">Target Delivery</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Loading delivery projects...
                  </td>
                </tr>
              ) : pagination.pageItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    No delivery projects yet. Move an opportunity to{" "}
                    <strong>Closed Won</strong> in the Sales Pipeline to create one automatically.
                  </td>
                </tr>
              ) : (
                pagination.pageItems.map((project) => (
                  <tr
                    key={String(project._id || project.project_code)}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold text-[#0167D6]">
                          {project.project_code}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">
                          ← {project.opportunity_code}
                        </span>
                      </div>
                      <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                        {project.project_name}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <Link
                        href={`/dashboard/crm/customers/${encodeURIComponent(
                          project.customer_id
                        )}`}
                        className="flex items-center gap-2 hover:text-[#0167D6] transition"
                      >
                        <CrmAvatar name={project.customer_name} size="sm" tone="blue" />
                        <div>
                          <div className="font-semibold text-slate-800 dark:text-slate-200">
                            {project.customer_name}
                          </div>
                          {project.company_name && (
                            <div className="text-[10px] text-slate-400">
                              {project.company_name}
                            </div>
                          )}
                        </div>
                      </Link>
                    </td>
                    <td className="py-3 px-3">
                      <select
                        value={project.delivery_stage}
                        onChange={(e) =>
                          updateProject(project, {
                            delivery_stage: e.target.value as ProjectDeliveryStage,
                          })
                        }
                        className={`h-7 rounded-full border px-2.5 text-[11px] font-semibold cursor-pointer ${getDeliveryStageBadgeClass(
                          project.delivery_stage
                        )}`}
                      >
                        {PROJECT_DELIVERY_STAGES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-3">
                      <Input
                        defaultValue={project.assigned_team}
                        onBlur={(e) => {
                          if (e.target.value !== project.assigned_team) {
                            updateProject(project, { assigned_team: e.target.value });
                          }
                        }}
                        className="h-7 text-xs w-40"
                      />
                    </td>
                    <td className="py-3 px-3 text-slate-700 dark:text-slate-300 font-medium">
                      {project.salesperson_name}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                      ৳ {(project.project_value || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 px-4">
                      <div className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <Input
                          type="date"
                          defaultValue={project.target_delivery_date || ""}
                          onBlur={(e) => {
                            if (e.target.value !== (project.target_delivery_date || "")) {
                              updateProject(project, {
                                target_delivery_date: e.target.value,
                              });
                            }
                          }}
                          className="h-7 text-xs w-32"
                        />
                      </div>
                    </td>
                  </tr>
                ))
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
          itemLabel="projects"
          onPageChange={setCurrentPage}
        />
      </Card>
    </div>
  );
}
