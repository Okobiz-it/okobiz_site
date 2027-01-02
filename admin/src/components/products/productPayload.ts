import { isYouTubeUrl, getYouTubeThumbnailUrl } from "@/lib/utils/youtube";
import type { ProductFormState } from "./types";

export function buildProductPayload(form: ProductFormState, cleanSlug: string) {
  let activeVideo = "";
  if (form.mediaType === "video") {
    if (form.youtubeUrl && isYouTubeUrl(form.youtubeUrl)) {
      activeVideo = form.youtubeUrl.trim();
    } else if (form.video) {
      activeVideo = form.video.trim();
    }
  }

  let activeVideoThumb = form.videoThumbnail?.trim() || "";
  if (form.mediaType === "video" && isYouTubeUrl(activeVideo)) {
    const ytThumb = getYouTubeThumbnailUrl(activeVideo);
    if (ytThumb && (!activeVideoThumb || activeVideoThumb.startsWith("/assets/"))) {
      activeVideoThumb = ytThumb;
    }
  }

  const primaryThumb =
    form.mediaType === "video" && activeVideoThumb
      ? activeVideoThumb
      : form.thumbnail || form.images[0] || "/assets/web-2-DujjTO8C.webp";

  const finalCategory =
    form.category === "Custom" && form.customCategory?.trim()
      ? form.customCategory.trim()
      : form.category;

  return {
    title: form.title.trim(),
    slug: cleanSlug,
    tagline: form.tagline.trim(),
    category: finalCategory,
    mediaType: form.mediaType,
    thumbnail: primaryThumb,
    images: form.images.length > 0 ? form.images : form.thumbnail ? [form.thumbnail] : [],
    video: activeVideo,
    videoThumbnail: activeVideoThumb,
    liveUrl: form.liveUrl.trim(),
    whatsappNumber: form.whatsappNumber.trim() || "+8801973590937",
    popularBadge: form.popularBadge,
    featuredBadge: form.featuredBadge,
    order: Number(form.order) || 1,
    status: form.status,
    description: form.description,
    features: form.featuresText
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean),
    techStack: form.techStack || [],
    pricingPlans: form.pricingPlans.map((p) => ({
      name: p.name,
      price: Number(p.price) || 0,
      discountPrice: Number(p.discountPrice) || 0,
      period: p.period,
      badge: p.badge,
      description: p.description,
      features: p.featuresText
        .split("\n")
        .map((f) => f.trim())
        .filter(Boolean),
      isPopular: p.isPopular,
    })),
    reviews: form.reviews.map((r) => ({
      name: r.name.trim() || "Satisfied Client",
      designation: r.designation.trim(),
      company: r.company.trim(),
      location: r.location.trim(),
      rating: Number(r.rating) || 5,
      comment: r.comment.trim(),
      tag: r.tag.trim(),
    })),
  };
}
