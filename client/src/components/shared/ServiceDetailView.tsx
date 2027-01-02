"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Layers, Phone } from "lucide-react";
import PageBanner from "@/components/layout/PageBanner";
import TalkCta from "@/components/shared/TalkCta";
import UniversalLoader from "@/components/feedback/UniversalLoader";
import DataLoadError from "@/components/feedback/DataLoadError";
import {
  ServiceClientItem,
  getServices,
  getServiceBySlug
} from "@/lib/api";
import BusinessSoftwareView from "../../features/services/BusinessSoftwareView";
import AmenityLandingView from "../../features/services/AmenityLandingView";
import AdMediaView from "../../features/services/AdMediaView";
import EventManagementView from "../../features/services/EventManagementView";

interface ServiceDetailViewProps {
  slug: string;
  initialService?: ServiceClientItem | null;
}

export default function ServiceDetailView({ slug, initialService }: ServiceDetailViewProps) {
  const [service, setService] = useState<ServiceClientItem | null>(initialService || null);
  const [allServices, setAllServices] = useState<ServiceClientItem[]>([]);
  const [loading, setLoading] = useState(!initialService);
  const [error, setError] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(false);
      const [fetchedService, servicesList] = await Promise.all([
        initialService ? Promise.resolve(initialService) : getServiceBySlug(slug),
        getServices().catch(() => [])
      ]);

      let resolved = fetchedService;
      if (!resolved && Array.isArray(servicesList)) {
        resolved = servicesList.find(
          s => s.slug === slug ||
               s.slug === `${slug}-service` ||
               slug === `${s.slug}-service`
        ) || null;
      }

      if (resolved) {
        setService(resolved);
      } else {
        setError(true);
      }

      if (Array.isArray(servicesList) && servicesList.length > 0) {
        setAllServices(servicesList);
      }
    } catch (err) {
      console.error("Error loading service detail:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [slug, initialService]);

  if (loading) {
    return <UniversalLoader fullScreen size="lg" />;
  }

  if (error || !service) {
    return (
      <div className="bg-slate-50 dark:bg-black text-slate-900 dark:text-white min-h-screen">
        <PageBanner
          title="Service Offering"
          subtitle="Explore our full range of enterprise digital capabilities"
        />
        <div className="max-w-screen-md mx-auto px-4 py-20">
          <DataLoadError
            title="Service Couldn't Load"
            message="We were unable to locate this specific service or retrieve live data from the server. Please check your connection or browse our services catalog."
            onRetry={loadData}
          />
          <div className="text-center mt-6">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-md"
            >
              Browse All Services
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeService = service;

  // Other active services for quick navigation
  const otherServices = allServices.filter(
    s => s.slug !== activeService.slug && s._id !== activeService._id
  );

  return (
    <div className="bg-white dark:bg-black text-slate-900 dark:text-white transition-colors">
      {/* Hero Banner */}
      <PageBanner
        title={activeService.title}
        subtitle={
          activeService.bannerSubtitle ||
          activeService.shortDesc ||
          "Custom, scalable, and high-performance digital platforms tailored to your business"
        }
      />

      {/* Navigation Breadcrumb Strip */}
      <div className="bg-slate-100 dark:bg-[#111215] border-b border-slate-200 dark:border-gray-800/80 py-3.5">
        <div className="max-w-screen-2xl mx-auto px-4 lg:px-12 xl:px-20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-gray-400 hover:text-[#0167D6] dark:hover:text-white transition"
          >
            <ArrowLeft size={14} /> Back to All Services
          </Link>

          {/* Quick Pillar Switcher */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
            <span className="text-[11px] font-semibold text-slate-400 dark:text-gray-500 whitespace-nowrap hidden md:inline">
              Core Pillars:
            </span>
            {allServices.map((srv) => (
              <Link
                key={srv._id || srv.slug}
                href={`/services/${srv.slug}`}
                className={`px-3 py-1 rounded-[4px] text-xs font-semibold whitespace-nowrap transition ${
                  srv.slug === activeService.slug
                    ? "bg-[#0167D6] text-white font-bold"
                    : "bg-white dark:bg-[#181A1D] text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-gray-800"
                }`}
              >
                {srv.title}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Main Landing Page View for the Service */}
      <main className="max-w-screen-2xl mx-auto px-4 lg:px-12 xl:px-20 pt-10 sm:pt-14">
        {activeService.slug === "business-software" ? (
          <BusinessSoftwareView service={activeService} />
        ) : activeService.slug === "ad-media" ? (
          <AdMediaView service={activeService} />
        ) : activeService.slug === "event-management" ? (
          <EventManagementView service={activeService} />
        ) : (
          <AmenityLandingView service={activeService} />
        )}
      </main>

      {/* Global Call to Action Bar */}
      <TalkCta />
    </div>
  );
}
