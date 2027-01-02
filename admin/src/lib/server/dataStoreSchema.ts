export interface DataStoreSchema {
  heroSlides: Array<{
    _id: string;
    title: string;
    img: string;
    order: number;
    isActive: boolean;
    buttonText: string;
    buttonLink: string;
  }>;
  clients: Array<{
    _id: string;
    name: string;
    image: string;
    websiteLink?: string;
    order: number;
    isActive: boolean;
  }>;
  themes: Array<{
    _id: string;
    websiteTitle: string;
    slug?: string;
    category: string;
    clientName?: string;
    mediaType?: "image" | "video";
    price: number;
    discountPrice: number;
    websiteLink: string;
    photo: string;
    video?: string;
    videoThumbnail?: string;
    popularBadge?: boolean;
    featuredBadge?: boolean;
    description: string;
    challenge?: string;
    solution?: string;
    features: string[];
    createdAt: string;
  }>;
  products: Array<{
    _id: string;
    title: string;
    slug?: string;
    tagline?: string;
    category: string;
    mediaType: "image" | "video";
    thumbnail: string;
    images: string[];
    video?: string;
    videoThumbnail?: string;
    description: string;
    features: string[];
    pricingPlans: Array<{
      name: string;
      price: number;
      discountPrice?: number;
      period?: string;
      badge?: string;
      description?: string;
      features: string[];
      isPopular?: boolean;
    }>;
    reviews?: Array<{
      name: string;
      designation?: string;
      company?: string;
      location?: string;
      rating: number;
      comment: string;
      tag?: string;
    }>;
    liveUrl?: string;
    whatsappNumber?: string;
    popularBadge?: boolean;
    featuredBadge?: boolean;
    order?: number;
    status: "active" | "draft";
    createdAt: string;
  }>;
  gallery: Array<{
    _id: string;
    title: string;
    category: string;
    imageUrl: string;
    description?: string;
    order: number;
    featured: boolean;
    createdAt: string;
  }>;
  blogs: Array<{
    _id: string;
    title: string;
    slug?: string;
    content: string;
    category: string;
    author: string;
    photo: string;
    createdAt: string;
    commentsCount: number;
    isPublished: boolean;
  }>;
  emailTemplates?: Array<{
    _id: string;
    name: string;
    subject: string;
    body: string;
    isDefault?: boolean;
    createdAt?: string;
    updatedAt?: string;
  }>;
  team: Array<{
    _id: string;
    name: string;
    designation: string;
    image: string;
    type: "team" | "advisor";
    order: number;
  }>;
  services: Array<{
    _id: string;
    title: string;
    slug: string;
    isActive?: boolean;
    shortDesc: string;
    fullDesc: string;
    icon?: string;
    image?: string;
    thumbnail?: string;
    bannerImage?: string;
    bannerSubtitle?: string;
    mediaType?: "image" | "video";
    images?: string[];
    video?: string;
    videoThumbnail?: string;
    features: string[];
    whyChooseUs?: Array<{ title: string; desc: string }>;
    techStack?: string[];
    pricingPlans: Array<{
      name: string;
      price: number;
      discountPrice?: number;
      period?: string;
      badge?: string;
      description?: string;
      features: string[];
      isPopular?: boolean;
    }>;
    amenities?: Array<{
      id: string;
      title: string;
      tagline?: string;
      description: string;
      image?: string;
      features: string[];
      pricingPlans: Array<{
        name: string;
        price: number;
        discountPrice?: number;
        period: string;
        badge?: string;
        description: string;
        features: string[];
        isPopular: boolean;
      }>;
      techStack?: string[];
    }>;
    adMediaHighlights?: Array<{
      title: string;
      category: string;
      videoUrl?: string;
      thumbnail?: string;
      description?: string;
    }>;
    eventHighlights?: Array<{
      title: string;
      type: string;
      image?: string;
      description?: string;
    }>;
    order?: number;
  }>;
  faqs: Array<{
    _id: string;
    question: string;
    answer: string;
    category: string;
    order: number;
  }>;
  media: Array<{
    _id: string;
    name: string;
    filename: string;
    path: string;
    type: "image" | "pdf" | "video";
    size: number;
    mimeType: string;
    url: string;
    createdAt: string;
  }>;
  inquiries: Array<{
    _id: string;
    name: string;
    email: string;
    phone: string;
    service: string;
    message: string;
    status: "new" | "in_progress" | "resolved";
    createdAt: string;
  }>;
  jobs?: Array<{
    _id: string;
    title: string;
    slug: string;
    department: string;
    employmentType: string;
    workplaceType: string;
    location: string;
    experience: string;
    salary: string;
    vacancies: number;
    deadline: string;
    description: string;
    responsibilities: string[];
    requirements: string[];
    benefits: string[];
    status: "active" | "closed";
    order: number;
    createdAt: string;
    updatedAt?: string;
  }>;
  jobApplications?: Array<{
    _id: string;
    jobId: string;
    jobTitle: string;
    name: string;
    email: string;
    phone: string;
    portfolioUrl?: string;
    githubUrl?: string;
    linkedinUrl?: string;
    resumeUrl: string;
    coverNote?: string;
    experienceYears?: string;
    currentCompany?: string;
    expectedSalary?: string;
    noticePeriod?: string;
    status: "new" | "reviewing" | "shortlisted" | "interview" | "offered" | "rejected" | "hired";
    notes?: string;
    emailsSent?: Array<{
      subject: string;
      message: string;
      sentAt: string;
      sentBy?: string;
      status: "sent" | "simulated" | "failed";
    }>;
    createdAt: string;
    updatedAt?: string;
  }>;
  quotations?: Array<any>;
  settings: {
    siteName: string;
    contactPhone: string;
    contactEmail: string;
    contactAddress: string;
    whatsappNumber: string;
    stats: {
      journeyStarted: string;
      happyClients: string;
      teamMembers: string;
      yearsOfExcellence: string;
    };
    portfolioPdf?: {
      heading: string;
      subheading: string;
      pdfUrl: string;
      badge?: string;
    };
    defaultTermsAndConditions?: string;
  };
}

