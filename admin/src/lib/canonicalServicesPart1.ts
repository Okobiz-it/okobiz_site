import type { CanonicalService } from "./canonicalServicesTypes";

export const CANONICAL_SERVICES_PART1: CanonicalService[] = [
  {
    _id: "srv-web-dev",
    title: "Web Design & Development",
    slug: "web-design-development",
    isActive: true,
    shortDesc: "Crafting modern, lightning-fast, and conversion-focused websites tailored to amplify your brand authority.",
    fullDesc: "From custom corporate portals to immersive web applications, we engineer scalable, beautiful, and secure digital web experiences tailored to your business goals.",
    icon: "Monitor",
    image: "/assets/website-app-DOXr3sR7.webp",
    thumbnail: "/assets/website-app-DOXr3sR7.webp",
    bannerImage: "/assets/website-app-DOXr3sR7.webp",
    bannerSubtitle: "Custom, scalable, and high-performance digital web platforms",
    mediaType: "image",
    images: ["/assets/website-app-DOXr3sR7.webp"],
    order: 1,
    features: [
      "Custom responsive design for all screen resolutions",
      "Next-generation speed & Core Web Vitals optimization",
      "Enterprise security, SSL & automated cloud backups",
      "Dynamic CMS & effortless content administration"
    ],
    whyChooseUs: [
      { title: "Cutting-Edge Modern Tech", desc: "Built with Next.js 14, React, TypeScript, and high-performance cloud backends." },
      { title: "Conversion Architecture", desc: "Strategic UI/UX design structured intentionally to convert visitors into clients." },
      { title: "Long-term Maintenance", desc: "Dedicated warranty, security patches, and cloud uptime monitoring." }
    ],
    techStack: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Node.js", "MongoDB", "PostgreSQL"],
    pricingPlans: [
      {
        name: "Starter Web Presence",
        price: 20000,
        discountPrice: 16000,
        period: "One-Time Setup",
        badge: "Essential",
        description: "Perfect for startups and local businesses establishing a credible online brand.",
        features: [
          "5 Custom Responsive Pages",
          "Mobile & Tablet Friendly",
          "Contact Form & WhatsApp Chat",
          "Basic On-Page SEO Setup",
          "1 Month Complimentary Support"
        ],
        isPopular: false
      },
      {
        name: "Business Growth Suite",
        price: 45000,
        discountPrice: 38000,
        period: "One-Time Setup",
        badge: "Most Popular",
        description: "High-converting corporate portal with dynamic content management and lead funnels.",
        features: [
          "Up to 15 Custom Pages & Portals",
          "CMS Admin Panel for Easy Updates",
          "Advanced Speed & SEO Optimization",
          "Interactive Inquiry & Booking Engine",
          "3 Months Priority Support"
        ],
        isPopular: true
      },
      {
        name: "Enterprise Flagship",
        price: 90000,
        discountPrice: 80000,
        period: "One-Time Setup",
        badge: "Bespoke",
        description: "Custom engineered web application with bespoke workflows and cloud microservices.",
        features: [
          "Unlimited Dynamic Pages & Routes",
          "Custom Backend API & Database Architecture",
          "Role-Based Access & High Security",
          "Dedicated DevOps & Cloud Deployment",
          "6 Months 24/7 Dedicated SLA"
        ],
        isPopular: false
      }
    ],
    amenities: [
      {
        id: "ecommerce",
        title: "E-Commerce Websites",
        tagline: "High-Converting Online Stores & Marketplaces",
        description: "Full-featured online stores engineered with lightning checkout, automated inventory sync, discount coupon engines, and seamless payment gateway integrations (bKash, Nagad, SSLCommerz, Stripe).",
        image: "/assets/website-app-DOXr3sR7.webp",
        features: [
          "Instant Multi-Gateway Checkout (bKash, Nagad, Cards)",
          "Real-time Inventory & Invoice Generator",
          "Discount Coupons, Flash Sales & Abandoned Cart Recovery",
          "Mobile-Optimized Shopping Experience"
        ],
        techStack: ["Next.js", "React", "Node.js", "MongoDB", "Tailwind CSS"],
        pricingPlans: [
          {
            name: "Starter Boutique Store",
            price: 28000,
            discountPrice: 24000,
            period: "One-Time Setup",
            badge: "Starter",
            description: "For emerging retail brands and online boutiques.",
            features: ["Up to 200 Products", "Local Gateway Integration", "Invoice Generation", "1 Month Support"],
            isPopular: false
          },
          {
            name: "Growth Store Pro",
            price: 52000,
            discountPrice: 45000,
            period: "One-Time Setup",
            badge: "Most Popular",
            description: "Full-scale custom store with automated inventory & POS sync.",
            features: ["Unlimited Products", "Custom Cart & Checkout", "Speed & SEO Optimized", "Coupons & Order Tracking", "3 Months Support"],
            isPopular: true
          },
          {
            name: "Enterprise Marketplace",
            price: 95000,
            discountPrice: 85000,
            period: "One-Time Setup",
            badge: "Flagship",
            description: "High-volume headless commerce architecture with multi-vendor capabilities.",
            features: ["Headless Commerce Architecture", "Multi-Vendor / Branch Ready", "Automated ERP Sync", "Dedicated Account Manager"],
            isPopular: false
          }
        ]
      },
      {
        id: "travel",
        title: "Travel & Booking Portals",
        tagline: "Dynamic Tour, Ticketing & Hotel Reservation Systems",
        description: "Custom booking engines tailored for travel agencies, flight booking hubs, tour operators, and resort hotels with real-time calendar availability and instant quote generation.",
        image: "/assets/website-app-DOXr3sR7.webp",
        features: [
          "Interactive Package Builder & Itinerary Generator",
          "Real-time Calendar Availability & Booking Requests",
          "Destination Guides, Photo Galleries & Client Reviews",
          "Automated WhatsApp & Email Booking Confirmations"
        ],
        techStack: ["Next.js", "React", "Node.js", "PostgreSQL"],
        pricingPlans: [
          {
            name: "Agency Portfolio & Inquiry",
            price: 32000,
            discountPrice: 28000,
            period: "One-Time Setup",
            badge: "Standard",
            description: "Showcase travel packages with seamless customer inquiry funnels.",
            features: ["Unlimited Tour Packages", "Inquiry & Booking Form", "Destination Guides", "1 Month Support"],
            isPopular: false
          },
          {
            name: "Automated Booking Hub",
            price: 60000,
            discountPrice: 52000,
            period: "One-Time Setup",
            badge: "Most Popular",
            description: "Direct online reservation, deposits, and automated itinerary generation.",
            features: ["Real-time Booking Engine", "Payment Gateway Integration", "Custom Itinerary PDF Maker", "3 Months Support"],
            isPopular: true
          }
        ]
      },
      {
        id: "vlog",
        title: "Vlog & Content Hubs",
        tagline: "Media Networks, Video Streams & Creator Portals",
        description: "High-performance media portals engineered for influencers, vloggers, and digital publishers with fast video streaming embeds, newsletter subscription funnels, and sponsor showcase zones.",
        image: "/assets/website-app-DOXr3sR7.webp",
        features: [
          "Curated Video & Podcast Episode Feeds",
          "Newsletter & Community Subscription Growth",
          "Sponsor & Ad Monetization Placements",
          "Ultra-Fast Global CDN Media Delivery"
        ],
        techStack: ["Next.js", "Tailwind CSS", "YouTube API", "Vimeo"],
        pricingPlans: [
          {
            name: "Creator Launchpad",
            price: 22000,
            discountPrice: 18000,
            period: "One-Time Setup",
            badge: "Starter",
            description: "Clean, personal creator hub with social feeds and video showcases.",
            features: ["YouTube & Social Media Auto-Sync", "Clean Dark/Light Reader", "Newsletter Signup", "1 Month Support"],
            isPopular: false
          },
          {
            name: "Media Network Pro",
            price: 45000,
            discountPrice: 38000,
            period: "One-Time Setup",
            badge: "Most Popular",
            description: "Full digital publication platform with premium reader memberships.",
            features: ["Subscriber Paywall & Memberships", "Podcast & Video Embeds", "High Traffic Scalability", "Email Newsletter Automation"],
            isPopular: true
          }
        ]
      },
      {
        id: "corporate",
        title: "Corporate & Enterprise Sites",
        tagline: "Institutional Authority & High-Value B2B Lead Engines",
        description: "Bespoke corporate websites built for established enterprises, financial firms, and consulting agencies needing commanding brand presence and secure lead capture funnels.",
        image: "/assets/website-app-DOXr3sR7.webp",
        features: [
          "Bespoke Brand Identity & Typography",
          "Multi-Department Service Showcases & Case Studies",
          "CRM-Connected Lead Capture Funnels",
          "Compliance, High Security & Accessibility Standards"
        ],
        techStack: ["Next.js", "TypeScript", "Tailwind CSS"],
        pricingPlans: [
          {
            name: "Corporate Standard",
            price: 38000,
            discountPrice: 32000,
            period: "One-Time Setup",
            badge: "Essential",
            description: "Professional corporate presence with tailored sections and case studies.",
            features: ["Up to 10 Custom Pages", "Lead Capture System", "High-Speed Performance", "Security & SSL Config"],
            isPopular: false
          },
          {
            name: "Enterprise Leader",
            price: 72000,
            discountPrice: 62000,
            period: "One-Time Setup",
            badge: "Most Popular",
            description: "Comprehensive corporate presence with interactive career and investor relations portals.",
            features: ["Interactive Components", "CRM / ERP Lead Routing", "Investor & Career Portals", "Advanced Analytics & Audit"],
            isPopular: true
          }
        ]
      },
      {
        id: "custom",
        title: "Custom Web Platforms",
        tagline: "Bespoke SaaS, Client Portals & Web Applications",
        description: "Tailor-made web applications developed from scratch with complex user roles, dynamic databases, third-party integrations, and automated operational pipelines.",
        image: "/assets/website-app-DOXr3sR7.webp",
        features: [
          "Custom Database Architecture & Secure REST/GraphQL APIs",
          "Granular Role-Based Access Control (RBAC)",
          "Interactive Real-Time Dashboards & Visualizations",
          "Scalable Cloud Containerization & DevOps Ready"
        ],
        techStack: ["React", "Next.js", "Node.js", "MongoDB", "PostgreSQL"],
        pricingPlans: [
          {
            name: "Custom MVP",
            price: 55000,
            discountPrice: 48000,
            period: "One-Time Setup",
            badge: "Prototype",
            description: "Quickly validate and launch your custom software concept.",
            features: ["Core Feature Architecture", "User Authentication & RBAC", "Clean UI/UX System", "Cloud Hosting Setup"],
            isPopular: false
          },
          {
            name: "Full Production Platform",
            price: 110000,
            discountPrice: 95000,
            period: "One-Time Setup",
            badge: "Flagship",
            description: "Mission-critical custom platform engineered for massive scale.",
            features: ["Complex Workflows & Automation", "Third-Party API Integrations", "Security Audited & Hardened", "Ongoing DevOps & SLA"],
            isPopular: true
          }
        ]
      }
    ]
  },
  {
    _id: "srv-business-software",
    title: "Business Software",
    slug: "business-software",
    isActive: true,
    shortDesc: "Turnkey enterprise SaaS platforms, POS systems, ERPs, and cloud solutions designed to automate business operations.",
    fullDesc: "Complete cloud-based business management software including multi-branch ERPs, Point-of-Sale systems, pharmacy managers, and automated restaurant suites with live interactive demos.",
    icon: "Layers",
    image: "/assets/website-app-DOXr3sR7.webp",
    thumbnail: "/assets/website-app-DOXr3sR7.webp",
    bannerImage: "/assets/website-app-DOXr3sR7.webp",
    bannerSubtitle: "Mission-critical turnkey SaaS products and business software suites",
    mediaType: "image",
    images: ["/assets/website-app-DOXr3sR7.webp"],
    order: 2,
    features: [
      "Ready-to-deploy turnkey SaaS systems",
      "Live interactive demos available before purchase",
      "Offline sync, barcode scanning & thermal receipt printing",
      "Comprehensive multi-branch reporting & analytics"
    ],
    whyChooseUs: [
      { title: "Immediate Deployment", desc: "Get fully functional enterprise software running within 24 to 48 hours." },
      { title: "One-Time Ownership or Cloud", desc: "Flexible licensing with transparent pricing and zero hidden fees." },
      { title: "Local Support & Training", desc: "Hands-on staff training, hardware setup, and ongoing technical support." }
    ],
    techStack: ["React", "Next.js", "Node.js", "TypeScript", "MongoDB", "PostgreSQL", "Electron"],
    pricingPlans: [
      {
        name: "Single-Branch Starter",
        price: 25000,
        discountPrice: 20000,
        period: "One-Time Setup",
        badge: "Standard",
        description: "Complete software deployment for single-location outlets and offices.",
        features: ["Full Core Software License", "Local Network & Cloud Sync", "Receipt & Invoice Setup", "Staff Training Included"],
        isPopular: false
      },
      {
        name: "Multi-Branch Enterprise",
        price: 55000,
        discountPrice: 48000,
        period: "One-Time Setup",
        badge: "Most Popular",
        description: "Unified central management for multi-branch chains with consolidated accounting.",
        features: ["Central Cloud Database", "Multi-Branch Warehouse Transfer", "Advanced Role Permissions", "Executive Dashboard"],
        isPopular: true
      }
    ]
  },
];
