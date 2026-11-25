"use client";

import React, { useState } from "react";
import { X, CheckCircle2, Loader2, Send, Sparkles, Phone, Mail, User, FileText, ArrowRight } from "lucide-react";
import { sendHireUsInquiry } from "@/lib/api";

interface HireUsModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceTitle: string;
  amenityTitle?: string;
  packageTier?: string;
  amenitiesList?: Array<{ id: string; title: string }>;
}

export default function HireUsModal({
  isOpen,
  onClose,
  serviceTitle,
  amenityTitle = "",
  packageTier = "",
  amenitiesList = []
}: HireUsModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedAmenity, setSelectedAmenity] = useState(amenityTitle);
  const [selectedTier, setSelectedTier] = useState(packageTier);
  const [budget, setBudget] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setErrorMsg("Please fill in your name, email, and phone number.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await sendHireUsInquiry({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        serviceTitle,
        amenityTitle: selectedAmenity || amenityTitle,
        packageTier: selectedTier || packageTier,
        budget: budget.trim(),
        projectRequirements: notes.trim()
      });

      if (res.success) {
        setSubmitted(true);
      } else {
        setErrorMsg(res.message || "Something went wrong. Please try again.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to submit request.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setName("");
    setEmail("");
    setPhone("");
    setNotes("");
    setBudget("");
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in-50 cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-white dark:bg-[#15171D] border border-slate-200 dark:border-gray-800 rounded-lg shadow-2xl overflow-hidden cursor-default flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-[#111216]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#0167D6]/10 text-[#0167D6] flex items-center justify-center font-bold">
              <Sparkles size={16} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white uppercase tracking-wide">
                Hire Us &bull; {serviceTitle}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-gray-400">
                Let us know your specifications and our engineering team will get back to you.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-gray-800 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {submitted ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 size={36} />
              </div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                Inquiry Received Successfully!
              </h4>
              <p className="text-xs text-slate-600 dark:text-gray-300 max-w-md mx-auto leading-relaxed">
                Thank you for your interest in hiring <strong>Okobiz</strong> for <strong>{serviceTitle}</strong>. Your project proposal has been sent directly to our administration desk. We will review your requirements and reach out via phone or email shortly.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-6 py-2.5 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold shadow-md transition"
                >
                  Done &bull; Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3 rounded bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs">
                  {errorMsg}
                </div>
              )}

              {/* Context Pill */}
              {(selectedAmenity || packageTier) && (
                <div className="p-2.5 rounded bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/40 flex items-center gap-2 text-xs text-slate-700 dark:text-gray-300">
                  <span className="font-semibold text-[#0167D6]">Target Solution:</span>
                  <span className="font-bold">{selectedAmenity || serviceTitle}</span>
                  {selectedTier && (
                    <span className="px-2 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-bold">
                      {selectedTier}
                    </span>
                  )}
                </div>
              )}

              {/* Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Your Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="e.g. John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                      required
                    />
                    <User size={13} className="absolute left-2.5 top-2.5 text-slate-400" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Phone / WhatsApp <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      placeholder="e.g. +88019XXXXXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                      required
                    />
                    <Phone size={13} className="absolute left-2.5 top-2.5 text-slate-400" />
                  </div>
                </div>
              </div>

              {/* Email & Budget */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Work Email <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      placeholder="e.g. john@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                      required
                    />
                    <Mail size={13} className="absolute left-2.5 top-2.5 text-slate-400" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Approximate Budget (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. ৳ 35,000 - ৳ 60,000"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                  />
                </div>
              </div>

              {/* Amenities Dropdown (if multiple amenities are available) */}
              {amenitiesList.length > 0 && !amenityTitle && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Select Specific Solution / Category
                  </label>
                  <select
                    value={selectedAmenity}
                    onChange={(e) => setSelectedAmenity(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                  >
                    <option value="">General Project ({serviceTitle})</option>
                    {amenitiesList.map((a) => (
                      <option key={a.id} value={a.title}>
                        {a.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Project Requirements */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Tell Us About Your Project &amp; Goals
                </label>
                <textarea
                  rows={3}
                  placeholder="Share details such as target deadline, required integrations, specific features, or reference links..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6] leading-relaxed"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-200 dark:border-gray-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded text-xs font-semibold text-slate-600 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-gray-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                  <span>Submit Hire Request</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
