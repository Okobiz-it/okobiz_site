"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  Clock,
  DollarSign,
  Users,
  Calendar,
  CheckCircle2,
  Sparkles,
  Share2,
  CheckCheck,
} from "lucide-react";
import PageBanner from "@/components/layout/PageBanner";
import TalkCta from "@/components/shared/TalkCta";
import UniversalLoader from "@/components/feedback/UniversalLoader";
import DataLoadError from "@/components/feedback/DataLoadError";
import { getJobBySlug, type JobItem } from "@/lib/api";
import { sanitizeHtml } from "@/lib/sanitizeHtml";
import JobApplicationSidebar from "./JobApplicationSidebar";

export default function CareerDetailClient() {
  const params = useParams();
  const slug = params?.slug as string;

  const [job, setJob] = useState<JobItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const fetchJob = async () => {
    try {
      setLoading(true);
      setError(false);
      if (slug) {
        const item = await getJobBySlug(slug);
        if (item) {
          setJob(item);
        } else {
          setError(true);
        }
      } else {
        setError(true);
      }
    } catch (err) {
      console.warn("Failed to fetch job details:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJob();
  }, [slug]);

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  if (loading) {
    return <UniversalLoader fullScreen size="lg" />;
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black text-slate-900 dark:text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md w-full">
          <DataLoadError
            title="Position Couldn't Load"
            message="We were unable to locate this specific job opening or fetch live details from the database. Please check your connection or explore our active career openings."
            onRetry={fetchJob}
          />
          <div className="mt-4">
            <Link
              href="/career"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#0167D6] hover:bg-blue-600 !text-white text-xs font-bold uppercase rounded-[4px] shadow-md transition"
            >
              <ArrowLeft size={14} /> View All Openings
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#000000] text-slate-800 dark:text-gray-200 selection:bg-[#3368B2] selection:text-white">
      <PageBanner
        title={job.title}
        subtitle={`${job.department} • ${job.workplaceType} (${job.location}) • ${job.employmentType}`}
      />

      <div className="max-w-screen-2xl mx-auto px-4 lg:px-12 xl:px-20 py-12 sm:py-16">
        <div className="mb-8">
          <Link
            href="/career"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-gray-400 hover:text-[#0167D6] dark:hover:text-white transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform text-[#0167D6]" />
            <span>Back to All Openings</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 xl:col-span-7 space-y-8">
            <div className="bg-white dark:bg-[#121316] border border-slate-200 dark:border-gray-800 rounded-[4px] p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-[4px] text-xs font-bold bg-blue-50 dark:bg-[#3368B2]/20 text-[#0167D6] dark:text-[#3368B2] border border-blue-200 dark:border-[#3368B2]/40">
                  {job.department}
                </span>
                <span className="px-3 py-1 rounded-[4px] text-xs font-bold bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/40">
                  {job.workplaceType}
                </span>
                <span className="px-3 py-1 rounded-[4px] text-xs font-semibold bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300">
                  {job.employmentType}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                {job.title}
              </h1>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-gray-800 text-xs text-slate-700 dark:text-gray-300">
                <div className="space-y-1">
                  <span className="text-slate-500 dark:text-gray-500 block uppercase text-[10px] font-bold">Office Location</span>
                  <div className="flex items-center gap-1.5 text-slate-900 dark:text-white font-medium">
                    <MapPin className="w-3.5 h-3.5 text-[#0167D6] shrink-0" />
                    <span>{job.location}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-slate-500 dark:text-gray-500 block uppercase text-[10px] font-bold">Experience Required</span>
                  <div className="flex items-center gap-1.5 text-slate-900 dark:text-white font-medium">
                    <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-gray-400 shrink-0" />
                    <span>{job.experience}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-slate-500 dark:text-gray-500 block uppercase text-[10px] font-bold">Monthly Compensation</span>
                  <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                    <DollarSign className="w-3.5 h-3.5 shrink-0" />
                    <span>{job.salary}</span>
                  </div>
                </div>

                {job.vacancies && (
                  <div className="space-y-1">
                    <span className="text-slate-500 dark:text-gray-500 block uppercase text-[10px] font-bold">Vacancies</span>
                    <div className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400 font-bold">
                      <Users className="w-3.5 h-3.5 shrink-0" />
                      <span>{job.vacancies} Position{job.vacancies === 1 ? "" : "s"}</span>
                    </div>
                  </div>
                )}

                {job.deadline && (
                  <div className="space-y-1">
                    <span className="text-slate-500 dark:text-gray-500 block uppercase text-[10px] font-bold">Application Deadline</span>
                    <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-medium">
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>{job.deadline}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white dark:bg-[#121316] border border-slate-200 dark:border-gray-800 rounded-[4px] p-6 sm:p-8 space-y-6 shadow-sm">
              {job.description && (
                <div
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(job.description) }}
                  className="prose dark:prose-invert max-w-none text-sm text-slate-700 dark:text-gray-300 leading-relaxed space-y-4 [&>h2]:text-base [&>h2]:sm:text-lg [&>h2]:font-bold [&>h2]:text-slate-900 dark:[&>h2]:text-white [&>h2]:uppercase [&>h2]:tracking-wider [&>h2]:pt-4 [&>h2:first-child]:pt-0 [&>h2]:border-t [&>h2:first-child]:border-t-0 [&>h2]:border-slate-200 dark:[&>h2]:border-gray-800/80 [&>h3]:text-sm [&>h3]:font-bold [&>h3]:text-slate-900 dark:[&>h3]:text-white [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:space-y-2 [&>ol]:list-decimal [&>ol]:pl-5 [&>ol]:space-y-2 [&>p]:leading-relaxed"
                />
              )}

              {job.responsibilities && job.responsibilities.length > 0 && !job.description.includes("Key Responsibilities") && (
                <div className="pt-4 border-t border-slate-200 dark:border-gray-800 space-y-3">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#0167D6]" />
                    <span>Key Responsibilities</span>
                  </h3>
                  <ul className="space-y-2.5">
                    {job.responsibilities.map((r, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-gray-300">
                        <span className="w-5 h-5 rounded-[4px] bg-blue-50 dark:bg-[#3368B2]/20 text-[#0167D6] dark:text-[#3368B2] flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {job.requirements && job.requirements.length > 0 && !job.description.includes("Required Qualifications") && (
                <div className="pt-4 border-t border-slate-200 dark:border-gray-800 space-y-3">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Required Qualifications &amp; Skills</span>
                  </h3>
                  <ul className="space-y-2.5">
                    {job.requirements.map((req, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-gray-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-1" />
                        <span className="leading-relaxed">{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {job.benefits && job.benefits.length > 0 && !job.description.includes("What We Offer") && (
                <div className="pt-4 border-t border-slate-200 dark:border-gray-800 space-y-3">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-500" />
                    <span>What We Offer (Perks &amp; Culture)</span>
                  </h3>
                  <ul className="space-y-2.5">
                    {job.benefits.map((b, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-gray-300">
                        <Sparkles className="w-4 h-4 text-purple-500 shrink-0 mt-1" />
                        <span className="leading-relaxed">{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-[#121316] border border-slate-200 dark:border-gray-800 rounded-[4px] p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Know someone who would be great for this role?</h4>
                <p className="text-xs text-slate-600 dark:text-gray-400 mt-0.5">Share this opening with colleagues and friends.</p>
              </div>
              <button
                onClick={handleCopyLink}
                className="px-4 py-2 bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 text-slate-800 dark:text-white text-xs font-semibold rounded-[4px] border border-slate-200 dark:border-transparent transition flex items-center gap-2 shrink-0 cursor-pointer shadow-xs"
              >
                {copiedLink ? <CheckCheck className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5 text-[#0167D6]" />}
                <span>{copiedLink ? "Link Copied!" : "Copy Job Link"}</span>
              </button>
            </div>
          </div>

          <JobApplicationSidebar jobId={job._id} jobTitle={job.title} />
        </div>
      </div>

      <TalkCta />
    </div>
  );
}
