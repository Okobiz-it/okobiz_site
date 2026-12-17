export interface PortfolioFormData {
  _id?: string;
  websiteTitle: string;
  slug: string;
  category: string;
  customCategory?: string;
  clientName: string;
  mediaType: "image" | "video";
  price: number;
  discountPrice: number;
  websiteLink: string;
  photo: string;
  images: string[];
  video: string;
  videoThumbnail: string;
  youtubeUrl: string;
  popularBadge: boolean;
  featuredBadge: boolean;
  description: string;
  challenge: string;
  solution: string;
  featuresText: string;
  techStack: string[];
}

export const DEFAULT_FORM: PortfolioFormData = {
  websiteTitle: "",
  slug: "",
  category: "Web Applications",
  customCategory: "",
  clientName: "",
  mediaType: "image",
  price: 0,
  discountPrice: 0,
  websiteLink: "",
  photo: "",
  images: [],
  video: "",
  videoThumbnail: "",
  youtubeUrl: "",
  popularBadge: false,
  featuredBadge: false,
  description: "",
  challenge: "",
  solution: "",
  featuresText: "",
  techStack: ["Next.js", "TypeScript", "Tailwind CSS", "MongoDB"],
};

export const CATEGORIES = [
  "Web Applications",
  "Enterprise ERP & SaaS",
  "E-Commerce Solutions",
  "Mobile Applications",
  "UI/UX Design Systems",
  "FinTech & POS Solutions",
  "Healthcare & Clinic ERP",
  "Custom"
];

