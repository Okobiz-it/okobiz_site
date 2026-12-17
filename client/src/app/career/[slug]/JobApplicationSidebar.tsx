"use client";

import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Send, Check, Loader2 } from "lucide-react";
import { applyForJob } from "@/lib/api";

interface JobApplicationSidebarProps {
  jobId: string;
  jobTitle: string;
}

export default function JobApplicationSidebar({
  jobId,
  jobTitle,
}: JobApplicationSidebarProps) {
  const router = useRouter();
  const [applicantName, setApplicantName] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");
  const [applicantPhone, setApplicantPhone] = useState("");
  const [applicantResumeUrl, setApplicantResumeUrl] = useState("");
  const [applicantPortfolio, setApplicantPortfolio] = useState("");
  const [applicantGithub, setApplicantGithub] = useState("");
  const [applicantLinkedin, setApplicantLinkedin] = useState("");
  const [applicantExperience, setApplicantExperience] = useState("");
  const [applicantCurrentCompany, setApplicantCurrentCompany] = useState("");
  const [applicantExpectedSalary, setApplicantExpectedSalary] = useState("");
  const [applicantNoticePeriod, setApplicantNoticePeriod] = useState("");
  const [applicantCoverNote, setApplicantCoverNote] = useState("");

  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const applyMutation = useMutation({
    mutationFn: (payload: Parameters<typeof applyForJob>[0]) => applyForJob(payload),
    onSuccess: (res) => {
      if (res.success) {
        setSubmitSuccess(true);
        setApplicantName("");
        setApplicantEmail("");
        setApplicantPhone("");
        setApplicantResumeUrl("");
        setApplicantPortfolio("");
        setApplicantGithub("");
        setApplicantLinkedin("");
        setApplicantExperience("");
        setApplicantCurrentCompany("");
        setApplicantExpectedSalary("");
        setApplicantNoticePeriod("");
        setApplicantCoverNote("");
      } else {
        setSubmitError(res.message || "Failed to submit application. Please try again.");
      }
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : undefined;
      setSubmitError(message || "Something went wrong. Please try again or email us directly.");
    },
  });
  const submitting = applyMutation.isPending;

  const handleSubmitApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName.trim() || !applicantEmail.trim() || !applicantPhone.trim() || !applicantResumeUrl.trim()) {
      setSubmitError("Please fill out all mandatory fields marked with an asterisk (*).");
      return;
    }

    setSubmitError("");
    applyMutation.mutate({
      jobId,
      jobTitle,
      name: applicantName.trim(),
      email: applicantEmail.trim(),
      phone: applicantPhone.trim(),
      resumeUrl: applicantResumeUrl.trim(),
      portfolioUrl: applicantPortfolio.trim(),
      githubUrl: applicantGithub.trim(),
      linkedinUrl: applicantLinkedin.trim(),
      experienceYears: applicantExperience.trim(),
      currentCompany: applicantCurrentCompany.trim(),
      expectedSalary: applicantExpectedSalary.trim(),
      noticePeriod: applicantNoticePeriod.trim(),
      coverNote: applicantCoverNote.trim(),
    });
  };

  return (
    <div className="lg:col-span-5 xl:col-span-5 lg:sticky lg:top-24">
      <div className="bg-white dark:bg-[#121316] border border-slate-200 dark:border-gray-800 rounded-[4px] p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 via-[#3368B2] to-emerald-400" />

        <div className="mb-6">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0167D6] dark:text-[#3368B2] block mb-1">
            Ready to Build?
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
            Apply For This Position
          </h3>
          <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">
            Fill out the form below. Our engineering leadership reviews every submission within 48 business hours.
          </p>
        </div>

        {submitSuccess ? (
          <div className="py-10 px-4 text-center bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-300 dark:border-emerald-500/40 rounded-[4px] space-y-4">
            <div className="w-16 h-16 rounded-[4px] bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
              <Check className="w-8 h-8" />
            </div>
            <h4 className="text-2xl font-black text-slate-900 dark:text-white">Application Received!</h4>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-gray-300 leading-relaxed">
              Thank you for your application for <strong className="text-slate-900 dark:text-white">{jobTitle}</strong> at okobiz! We have received your credentials and our talent acquisition team will review your profile and reach out shortly.
            </p>
            <button
              onClick={() => router.push("/career")}
              className="mt-3 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider rounded-[4px] transition-colors cursor-pointer shadow-md"
            >
              View Other Openings
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitApplication} className="space-y-4">
            {submitError && (
              <div className="p-3 text-xs bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-500/50 text-red-700 dark:text-red-300 rounded-[4px]">
                {submitError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Tanvir Ahmed"
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-black border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#0167D6] transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                required
                placeholder="e.g. tanvir@gmail.com"
                value={applicantEmail}
                onChange={(e) => setApplicantEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-black border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#0167D6] transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">
                  Phone / WhatsApp <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. +880 1700-000000"
                  value={applicantPhone}
                  onChange={(e) => setApplicantPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-black border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#0167D6] transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">
                  Total Experience <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 3.5 Years"
                  value={applicantExperience}
                  onChange={(e) => setApplicantExperience(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-black border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#0167D6] transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">
                Resume / CV Link (Google Drive, Dropbox) <span className="text-red-500">*</span>
              </label>
              <input
                type="url"
                required
                placeholder="https://drive.google.com/file/d/..."
                value={applicantResumeUrl}
                onChange={(e) => setApplicantResumeUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-black border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#0167D6] transition-colors"
              />
              <p className="text-[10px] text-slate-500 dark:text-gray-500 mt-1">
                Ensure link sharing permission is set to &ldquo;Anyone with the link can view&rdquo;.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">
                  Expected Monthly Salary (BDT)
                </label>
                <input
                  type="text"
                  placeholder="e.g. ৳100,000"
                  value={applicantExpectedSalary}
                  onChange={(e) => setApplicantExpectedSalary(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-black border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#0167D6] transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">
                  Notice Period
                </label>
                <input
                  type="text"
                  placeholder="e.g. 1 Month / Immediate"
                  value={applicantNoticePeriod}
                  onChange={(e) => setApplicantNoticePeriod(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-black border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#0167D6] transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">
                  Current Company
                </label>
                <input
                  type="text"
                  placeholder="e.g. Brain Station 23 / Freelance"
                  value={applicantCurrentCompany}
                  onChange={(e) => setApplicantCurrentCompany(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-black border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#0167D6] transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">
                  LinkedIn Profile URL
                </label>
                <input
                  type="url"
                  placeholder="https://linkedin.com/in/..."
                  value={applicantLinkedin}
                  onChange={(e) => setApplicantLinkedin(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-black border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#0167D6] transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">
                GitHub / Portfolio URL
              </label>
              <input
                type="url"
                placeholder="https://github.com/... or portfolio link"
                value={applicantGithub}
                onChange={(e) => setApplicantGithub(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-black border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#0167D6] transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">
                Cover Letter (Optional)
              </label>
              <textarea
                rows={4}
                placeholder="Briefly tell us why you are interested in this position, your relevant background, or paste your cover letter..."
                value={applicantCoverNote}
                onChange={(e) => setApplicantCoverNote(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 dark:bg-black border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#0167D6] transition-colors resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#0167D6] hover:bg-blue-600 disabled:opacity-60 text-white text-xs font-black uppercase tracking-wider rounded-[4px] shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting Application...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit Application</span>
                </>
              )}
            </button>
          </form>
        )}

        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-gray-800 text-center">
          <p className="text-[11px] text-slate-500 dark:text-gray-500">
            Questions about this role? Reach our recruitment leads directly at{" "}
            <a href="mailto:career@okobiz.com" className="text-[#0167D6] dark:text-[#3368B2] hover:underline font-semibold">
              career@okobiz.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
