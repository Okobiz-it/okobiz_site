import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Layers, AlertCircle, Sparkles } from "lucide-react";
import CategoryLandingView from "@/features/services/CategoryLandingView";
import PageBanner from "@/components/layout/PageBanner";
import { getServiceBySlug, ServiceClientItem, AmenityClientItem } from "@/lib/api";
import { createSlug } from "@/lib/slug";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{ slug: string; categorySlug: string }>;
}

function findAmenity(amenities: AmenityClientItem[] | undefined, categorySlug: string): AmenityClientItem | null {
  if (!amenities || amenities.length === 0) return null;
  const target = decodeURIComponent(categorySlug).toLowerCase().trim();
  const slugifiedTarget = target.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  return (
    amenities.find((a) => {
      const aId = (a.id || "").toLowerCase().trim();
      const aIdSlug = aId.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      const aTitleSlug = (a.title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      const aTitleClean = (a.title || "").toLowerCase().trim();
      const autoSlug = createSlug(a.title || "");

      return (
        aId === target ||
        aId === slugifiedTarget ||
        aIdSlug === slugifiedTarget ||
        aTitleSlug === slugifiedTarget ||
        aTitleClean === target ||
        autoSlug === slugifiedTarget
      );
    }) || null
  );
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug, categorySlug } = await params;
  const service = await getServiceBySlug(slug);

  if (!service) {
    return {
      title: "Category Not Found - okobiz",
      description: "The requested category could not be found."
    };
  }

  const amenity = findAmenity(service.amenities, categorySlug);

  if (!amenity) {
    return {
      title: `${service.title} Solutions - okobiz`,
      description: service.shortDesc || "Explore our specialized digital engineering solutions."
    };
  }

  return {
    title: `${amenity.title} - ${service.title} | okobiz`,
    description:
      amenity.description ||
      amenity.tagline ||
      `Professional ${amenity.title} solutions engineered by okobiz.`,
    keywords: [
      ...(amenity.features || []),
      ...(amenity.techStack || []),
      amenity.title,
      service.title,
      "okobiz software"
    ]
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug, categorySlug } = await params;
  const service = await getServiceBySlug(slug);

  if (!service) {
    return (
      <div className="bg-white dark:bg-black text-slate-900 dark:text-white min-h-[60vh]">
        <PageBanner title="Service Not Found" subtitle="okobiz &bull; Professional Solutions" />
        <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6">
          <AlertCircle size={44} className="text-amber-500 mx-auto" />
          <h2 className="text-2xl font-black">Service Not Located</h2>
          <p className="text-sm text-slate-600 dark:text-gray-400">
            We could not locate this service category. Please browse all available engineering solutions.
          </p>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-[4px] bg-[#0167D6] text-white text-xs font-bold uppercase tracking-wider"
          >
            <ArrowLeft size={14} /> Back to Services
          </Link>
        </div>
      </div>
    );
  }

  const amenity = findAmenity(service.amenities, categorySlug);

  if (!amenity) {
    return (
      <div className="bg-white dark:bg-black text-slate-900 dark:text-white min-h-[60vh]">
        <PageBanner
          title={`${service.title} Categories`}
          subtitle={`Explore dedicated solutions under ${service.title}`}
        />
        <div className="max-w-3xl mx-auto px-4 py-16 space-y-8">
          <div className="p-8 rounded-lg border border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-[#121316] text-center space-y-4">
            <Layers size={36} className="text-[#0167D6] mx-auto" />
            <h2 className="text-2xl font-black">Category Not Found</h2>
            <p className="text-sm text-slate-600 dark:text-gray-400">
              The solution category &ldquo;{categorySlug}&rdquo; does not exist or has been updated. Explore our other {service.title} categories below:
            </p>
            <Link
              href={`/services/${service.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0167D6] hover:underline"
            >
              <ArrowLeft size={14} /> View main {service.title} overview
            </Link>
          </div>

          {Array.isArray(service.amenities) && service.amenities.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-gray-400">
                Available Categories ({service.amenities.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {service.amenities.map((a) => {
                  const aSlug = a.id || createSlug(a.title);
                  return (
                    <Link
                      key={a.id}
                      href={`/services/${service.slug}/${aSlug}`}
                      className="p-5 rounded-lg border border-slate-200 dark:border-gray-800 bg-white dark:bg-[#15171C] hover:border-[#0167D6] transition group"
                    >
                      <h4 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#0167D6] transition">
                        {a.title}
                      </h4>
                      {a.tagline && (
                        <p className="text-xs text-slate-500 dark:text-gray-400 mt-1 line-clamp-1">
                          {a.tagline}
                        </p>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <Suspense fallback={null}>
      <CategoryLandingView service={service} amenity={amenity} />
    </Suspense>
  );
}
