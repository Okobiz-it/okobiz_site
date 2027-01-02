import type { DataStoreSchema } from "../server/dataStoreSchema";

export const DEFAULT_STORE_PRODUCTS: Pick<DataStoreSchema, "faqs" | "media" | "gallery" | "products"> = {
  faqs: [
    { _id: "faq-1", question: "What services does okobiz provide?", answer: "okobiz provides end-to-end digital solutions including Website & Web App Development, Mobile Applications (Flutter, React Native, iOS, Android), UI/UX Design, Motion Graphics, Branding, and Data-Driven Digital Marketing.", category: "General", order: 1 },
    { _id: "faq-2", question: "How can I start a project with okobiz?", answer: "You can click 'Get In Touch' or contact us via WhatsApp (+880 1973-590937) or email (info@okobiz.com). Our team will schedule a discovery call to discuss your specifications and provide a custom quote.", category: "Process", order: 2 },
    { _id: "faq-3", question: "Do you offer post-launch maintenance and support?", answer: "Yes! Every project includes dedicated warranty support, bug fixes, performance monitoring, security updates, and flexible monthly maintenance retainers.", category: "Support", order: 3 },
    { _id: "faq-4", question: "What is your typical project timeline?", answer: "Timelines depend on project complexity: standard corporate websites typically take 2-3 weeks, custom web apps take 4-8 weeks, and full mobile applications take 6-12 weeks.", category: "Timeline", order: 4 }
  ],
  media: [
    { _id: "med-1", name: "Okobiz Logo", filename: "okobiz-logo-C_Tt48xb.png", path: "/assets/okobiz-logo-C_Tt48xb.png", type: "image", size: 45200, mimeType: "image/png", url: "/assets/okobiz-logo-C_Tt48xb.png", createdAt: "2024-01-01T00:00:00.000Z" },
    { _id: "med-2", name: "Company Brochure Profile 2024", filename: "okobiz_company_profile_2024.pdf", path: "/assets/okobiz_company_profile.pdf", type: "pdf", size: 1845000, mimeType: "application/pdf", url: "/assets/okobiz_company_profile.pdf", createdAt: "2024-02-15T00:00:00.000Z" },
    { _id: "med-3", name: "Okobiz Corporate Showreel Demo", filename: "okobiz_corporate_reel.mp4", path: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", type: "video", size: 0, mimeType: "video/mp4", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", createdAt: "2024-03-01T00:00:00.000Z" }
  ],
  gallery: [
    { _id: "gal-1", title: "Annual Tech Innovation Summit & Award Ceremony", category: "Achievements", imageUrl: "/assets/about-33-B_PGTXVg.webp", description: "Celebrating our milestones and stellar client success stories.", order: 1, featured: true, createdAt: "2024-01-10T10:00:00.000Z" },
    { _id: "gal-2", title: "okobiz Core Engineering & Creative Team", category: "Team Moments", imageUrl: "/assets/clientsfotter-o_Y4RCBU.webp", description: "Collaboration and team unity at the heart of our software architecture.", order: 2, featured: true, createdAt: "2024-02-14T10:00:00.000Z" },
    { _id: "gal-3", title: "Creative Brainstorming & UI/UX Design Sprint", category: "Office Life", imageUrl: "/assets/about-BPfvng5e.webp", description: "Designing intuitive client experiences, wireframes, and modern concepts.", order: 3, featured: false, createdAt: "2024-03-05T10:00:00.000Z" },
    { _id: "gal-4", title: "High-Performance Web Architecture Session", category: "Projects", imageUrl: "/assets/web-2-DujjTO8C.webp", description: "Deep dive into Next.js server components and distributed backends.", order: 4, featured: true, createdAt: "2024-04-12T10:00:00.000Z" },
    { _id: "gal-5", title: "Motion Graphics & 3D Visual Rendering Lab", category: "Projects", imageUrl: "/assets/graphic-2-C80LdtU9.jpeg", description: "Crafting micro-animations, 3D brand visuals, and digital promotional assets.", order: 5, featured: false, createdAt: "2024-05-18T10:00:00.000Z" },
    { _id: "gal-6", title: "Digital Marketing Strategy & Conversion Workshop", category: "Events", imageUrl: "/assets/digital-2-snBkV2Qy.jpeg", description: "Audience analytics, conversion rate optimization, and ad campaigns analysis.", order: 6, featured: false, createdAt: "2024-06-20T10:00:00.000Z" }
  ],
  products: [
    {
      _id: "prod-1",
      title: "PharmaCare Pro - Pharmacy Management System",
      slug: "prod-1",
      tagline: "Complete Cloud Pharmacy & Medical Store POS, Batch Expiry Tracker, Generic Drug Search & Accounting ERP",
      category: "Healthcare & Pharmacy",
      mediaType: "video",
      thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
      images: [
        "/assets/web-2-DujjTO8C.webp",
        "/assets/about-BPfvng5e.webp",
        "/assets/about-33-B_PGTXVg.webp"
      ],
      video: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      videoThumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
      description: "<h2>Enterprise Pharmacy Management System (PharmaCare Pro)</h2><p>PharmaCare Pro is an all-in-one, highly scalable SaaS software designed specifically for retail pharmacies, pharmacy chains, and hospital drug dispensaries. Eliminate medicine expiry losses, streamline supplier procurement, and accelerate checkout with instant barcode POS billing.</p><h3>Key Business Capabilities:</h3><ul><li><strong>Intelligent Batch & Expiry Alert:</strong> Automatic advance warnings before medicines reach expiration date, preventing inventory waste.</li><li><strong>Generic Alternative Lookup:</strong> Instant generic substitute suggestion when a branded drug is out of stock.</li><li><strong>High-Speed Barcode POS:</strong> Fast checkout billing with thermal receipt printers, itemized VAT, and customer change calculators.</li><li><strong>Supplier & Purchase Ledger:</strong> Track drug purchase orders, payment terms, and vendor return vouchers effortlessly.</li><li><strong>Complete Financial Accounting:</strong> Daily cash register reconciliation, profit-and-loss reports, and stock valuation audits.</li></ul>",
      features: [
        "Automated Batch & Expiry Date Alert",
        "Generic Brand Recommendation System",
        "High-Speed Barcode & Thermal POS Billing",
        "Supplier Purchase Ledger & Return System",
        "Role-Based User Permissions (Cashier/Admin)",
        "Daily Cash Drawer & Profit-Loss Analytics"
      ],
      pricingPlans: [
        {
          name: "Starter Pharmacy",
          price: 15000,
          discountPrice: 20000,
          period: "One-Time Setup",
          badge: "Single Store",
          description: "Ideal for independent retail pharmacies and individual medicine dispensaries.",
          features: [
            "Single Counter POS Terminal",
            "Unlimited Medicines & Batches",
            "Batch & Expiry Date Tracking",
            "Thermal Receipt Printing",
            "Daily Sales & Profit Reports",
            "1 Year Free Cloud Hosting & Backups",
            "Free Onboarding & Data Migration"
          ],
          isPopular: false
        },
        {
          name: "Professional Pro",
          price: 28000,
          discountPrice: 35000,
          period: "One-Time Setup",
          badge: "Most Popular",
          description: "The complete standard for busy retail pharmacies with multiple billing counters.",
          features: [
            "Up to 3 Billing Counters",
            "Customer Due/Credit Ledger & SMS Alert",
            "Generic Drug Search & Alternate Lookup",
            "Supplier Purchase & Return Invoicing",
            "Damage & Expired Drug Write-Off Module",
            "Lifetime Software License",
            "Priority WhatsApp Support (24/7)"
          ],
          isPopular: true
        },
        {
          name: "Enterprise Multi-Branch",
          price: 55000,
          discountPrice: 70000,
          period: "One-Time Setup",
          badge: "Multi-Store",
          description: "Engineered for pharmacy chains and central warehouse medicine distributors.",
          features: [
            "Unlimited Branches & Central Warehouse",
            "Inter-Branch Stock Transfer & Approvals",
            "Custom Branded Android/Web Dashboard",
            "Automated Multi-Branch Cloud Sync",
            "Advanced Multi-Level Staff Roles",
            "Dedicated Account Manager",
            "On-site Staff Training & Full Customization"
          ],
          isPopular: false
        }
      ],
      reviews: [
        {
          name: "Dr. Rafiqul Islam",
          designation: "Managing Director",
          company: "Al-Madina Pharma Care Ltd.",
          location: "Dhaka",
          rating: 5,
          comment: "PharmaCare Pro completely eliminated our medicine expiry losses. The automatic advance alerts and barcode POS billing have made our checkout 3x faster. Outstanding software!",
          tag: "Pharmacy ERP"
        },
        {
          name: "Engr. Nazmul Huda",
          designation: "General Manager",
          company: "CarePlus Healthcare Diagnostics",
          location: "Chittagong",
          rating: 5,
          comment: "okobiz team deployed our full clinic and lab dispensary system in less than 48 hours. Direct WhatsApp support responds within minutes whenever we need anything.",
          tag: "Healthcare SaaS"
        }
      ],
      liveUrl: "https://okobiz.com/demo",
      whatsappNumber: "+8801973590937",
      popularBadge: true,
      featuredBadge: true,
      order: 1,
      status: "active",
      createdAt: "2024-03-01T10:00:00.000Z"
    },
    {
      _id: "prod-2",
      title: "RestoMaster - Restaurant POS & Cloud Kitchen ERP",
      slug: "prod-2",
      tagline: "Modern Dine-In, Table QR Ordering, Kitchen Display System (KDS), Parcel POS & Multi-Branch Cloud Management",
      category: "Restaurant & Food",
      mediaType: "image",
      thumbnail: "/assets/about-BPfvng5e.webp",
      images: [
        "/assets/about-BPfvng5e.webp",
        "/assets/web-2-DujjTO8C.webp",
        "/assets/clientsfotter-o_Y4RCBU.webp"
      ],
      video: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      videoThumbnail: "/assets/about-BPfvng5e.webp",
      description: "<h2>Complete Restaurant POS & Management System (RestoMaster)</h2><p>RestoMaster is built to deliver fast, mistake-free dining service for cafes, fine dining restaurants, fast-food outlets, and cloud kitchens. From table reservation to kitchen token generation and automated VAT billing, manage everything from any device.</p><h3>Why Leading Restaurants Trust RestoMaster:</h3><ul><li><strong>Interactive Floor Plan & Table Management:</strong> Real-time visual table occupancy, waiter order taking, and bill splitting.</li><li><strong>Kitchen Display System (KDS) & KOT:</strong> Instant kitchen ticket printing or screen display directly on kitchen tablets.</li><li><strong>Menu & Recipe Food Costing:</strong> Track raw ingredient usage (meat, oil, vegetables) with every food order to prevent wastage.</li><li><strong>Online Delivery Aggregator Integration:</strong> Centralize dine-in, takeaway, and delivery orders into a unified dashboard.</li><li><strong>Daily Shift & Cash Drawer Closeout:</strong> Detailed daily register settlement reports with cash, card, and mobile banking reconciliation.</li></ul>",
      features: [
        "Live Table Management & Floor Plan",
        "Kitchen Order Token (KOT) & KDS Screen",
        "Takeaway & Home Delivery Dispatch",
        "Recipe & Raw Ingredient Stock Control",
        "Waiter Mobile Tablet App Support",
        "Daily Register Cash Reconciliations"
      ],
      pricingPlans: [
        {
          name: "Cafe & Takeaway",
          price: 14000,
          discountPrice: 18000,
          period: "One-Time Setup",
          badge: "Starter",
          description: "Ideal for coffee shops, bakeries, food trucks, and small quick-service eateries.",
          features: [
            "1 Cashier Billing Counter",
            "Instant KOT Ticket Printing",
            "Takeaway & Dine-in Support",
            "Thermal Receipt Customization with Logo",
            "Daily Shift Sales Summary",
            "Lifetime License with No Monthly Fees",
            "Online Setup & Configuration"
          ],
          isPopular: false
        },
        {
          name: "Full Restaurant Pro",
          price: 26000,
          discountPrice: 34000,
          period: "One-Time Setup",
          badge: "Most Popular",
          description: "The complete powerhouse for dine-in restaurants, buffet halls, and busy cafes.",
          features: [
            "Unlimited Dining Tables & Floor Layout",
            "Waiter Tablet Ordering Interface",
            "Kitchen Display System (KDS) Screen",
            "Recipe Ingredient Deductions & Inventory",
            "Split Bill & Discount Coupons",
            "Customer Loyalty & Birthday SMS",
            "24/7 Dedicated Support Hotline"
          ],
          isPopular: true
        },
        {
          name: "Franchise & Cloud Kitchens",
          price: 48000,
          discountPrice: 62000,
          period: "One-Time Setup",
          badge: "Enterprise",
          description: "Built for multi-location restaurant chains, central kitchens, and food franchises.",
          features: [
            "Multi-Outlet Centralized Dashboard",
            "Central Commissary Raw Material Dispatches",
            "Aggregator Orders Central Hub",
            "Consolidated Group Financial Auditing",
            "Custom Mobile App for Brand Ordering",
            "Dedicated Software Engineer Support",
            "On-site Staff Training Included"
          ],
          isPopular: false
        }
      ],
      reviews: [
        {
          name: "Tanvir Ahmed",
          designation: "Founder & Owner",
          company: "The Smokehouse Grill & Cafe",
          location: "Gulshan",
          rating: 5,
          comment: "The table management and kitchen display (KDS) system transformed our dining service. Zero order mistakes and daily cash register reconciliation is seamless.",
          tag: "Restaurant POS"
        },
        {
          name: "Farhan Kabir",
          designation: "Managing Partner",
          company: "Taste of Italy Trattoria",
          location: "Banani",
          rating: 5,
          comment: "Recipe costing and ingredient tracking helped us cut food wastage by 22% in our very first month. Highly recommended for any restaurant owner.",
          tag: "Cloud Kitchen ERP"
        }
      ],
      liveUrl: "https://okobiz.com/demo",
      whatsappNumber: "+8801973590937",
      popularBadge: true,
      featuredBadge: true,
      order: 2,
      status: "active",
      createdAt: "2024-03-05T10:00:00.000Z"
    },
    {
      _id: "prod-3",
      title: "ShopFlow Pro - Supermarket & Retail POS ERP",
      slug: "prod-3",
      tagline: "High-Speed Barcode Billing, Multi-Warehouse Inventory, Customer Loyalty & Accounting ERP",
      category: "Retail & Supermarket",
      mediaType: "image",
      thumbnail: "/assets/about-33-B_PGTXVg.webp",
      images: [
        "/assets/about-33-B_PGTXVg.webp",
        "/assets/web-2-DujjTO8C.webp"
      ],
      video: "",
      videoThumbnail: "",
      description: "<h2>Complete Retail POS & Supermarket Inventory ERP (ShopFlow Pro)</h2><p>ShopFlow Pro powers modern retail outlets, supermarkets, electronics stores, and fashion boutiques. Built with blazingly fast scanning, offline-resilient billing, and comprehensive accounts management.</p><h3>Features that Accelerate Retail Growth:</h3><ul><li><strong>Fast Scanning & Shortcut Keys:</strong> Process up to 10 customers per minute with lightning-fast barcode barcode scanning.</li><li><strong>Automated Stock Re-order Alert:</strong> Get notified before items run out of stock with automatic purchase order recommendations.</li><li><strong>Customer Credit Ledger & Due Collection:</strong> Complete customer ledger with SMS reminders for pending dues.</li><li><strong>Barcode Label Generator:</strong> Print customized barcode stickers with price, item code, and store name directly from the software.</li></ul>",
      features: [
        "Ultra-Fast Barcode Scanning & Offline Mode",
        "Barcode Label Generator & Sticker Printing",
        "Supplier Purchase Orders & Payment Ledgers",
        "Customer Credit (Due) Ledger with SMS",
        "Multi-Unit Support (Pcs, Kg, Box, Pack)",
        "Automated Profit, Loss & VAT Reports"
      ],
      pricingPlans: [
        {
          name: "Single Store Standard",
          price: 12000,
          discountPrice: 16000,
          period: "One-Time Setup",
          badge: "Standard",
          description: "Perfect for grocery stores, boutiques, electronics shops, and department stores.",
          features: [
            "1 Billing POS Terminal",
            "Unlimited Products & Barcodes",
            "Barcode Sticker Generator",
            "Customer Due & Credit Tracking",
            "Daily & Monthly Sales Analytics",
            "Lifetime License Included",
            "Free Remote Installation"
          ],
          isPopular: false
        },
        {
          name: "Multi-Counter Pro",
          price: 24000,
          discountPrice: 30000,
          period: "One-Time Setup",
          badge: "Most Popular",
          description: "Tailored for high-footfall supermarkets and department stores with several cashiers.",
          features: [
            "Up to 4 Billing Counters",
            "Cashier Shift Reconciliations",
            "Automated Low-Stock Alerts",
            "SMS Bill Confirmation & Marketing",
            "Supplier Ledger & Aging Reports",
            "Cloud Backup Auto-Sync",
            "24/7 Priority WhatsApp Support"
          ],
          isPopular: true
        },
        {
          name: "Chain Store Enterprise",
          price: 45000,
          discountPrice: 58000,
          period: "One-Time Setup",
          badge: "Enterprise",
          description: "For retail brand chains with centralized warehouse purchasing and distribution.",
          features: [
            "Multi-Branch Central Inventory",
            "Central Purchasing & Stock Transfers",
            "Customer Global Loyalty Rewards Card",
            "Executive Business Intelligence Dashboard",
            "Role-Based Access Management",
            "Dedicated Support Account Manager",
            "On-site Setup & Staff Training"
          ],
          isPopular: false
        }
      ],
      reviews: [
        {
          name: "Shahidul Alam",
          designation: "Operations Head",
          company: "MegaMart Retail Chain",
          location: "Uttara",
          rating: 5,
          comment: "ShopFlow Pro handles our 4 cashier counters during peak rush without a single freeze. The customer due SMS notifications increased our collections significantly.",
          tag: "Supermarket ERP"
        }
      ],
      liveUrl: "https://okobiz.com/demo",
      whatsappNumber: "+8801973590937",
      popularBadge: false,
      featuredBadge: true,
      order: 3,
      status: "active",
      createdAt: "2024-03-10T10:00:00.000Z"
    }
  ],
};
