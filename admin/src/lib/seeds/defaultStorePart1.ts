import type { DataStoreSchema } from "../server/dataStoreSchema";

export const DEFAULT_STORE_PART1: Pick<DataStoreSchema, "heroSlides" | "clients" | "themes" | "blogs" | "team"> = {
  heroSlides: [
    { _id: "hero-1", title: "Drive Business, Elevate Success", img: "/assets/Untitled-10-C-7O9vGO.webp", order: 1, isActive: true, buttonText: "More Information", buttonLink: "/contact-us" },
    { _id: "hero-2", title: "Boosting Business Digitally", img: "/assets/Untitled-11-BtrXcvlB.webp", order: 2, isActive: true, buttonText: "Our Services", buttonLink: "/services" },
    { _id: "hero-3", title: "Transforming Ideas into Growth", img: "/assets/Untitled-12-DD3oUXmC.webp", order: 3, isActive: true, buttonText: "Explore Portfolio", buttonLink: "/portfolio" },
    { _id: "hero-4", title: "Where Creativity Meets Technology", img: "/assets/Untitled-13-C9Bpoyra.webp", order: 4, isActive: true, buttonText: "Get In Touch", buttonLink: "/contact-us" },
    { _id: "hero-5", title: "Empowering Your Digital future", img: "/assets/Untitled-14-FHKbdJRS.webp", order: 5, isActive: true, buttonText: "Our Story", buttonLink: "/about" }
  ],
  clients: [
    { _id: "c-1", name: "Nitol Niloy", image: "/assets/nitol niloy-C3PFPoNU.png", websiteLink: "https://nitolniloy.com.bd", order: 1, isActive: true },
    { _id: "c-2", name: "Agro Infusion", image: "/assets/agroinfusion-Drvh30g_.png", websiteLink: "https://agroinfusion.com", order: 2, isActive: true },
    { _id: "c-3", name: "OGV", image: "/assets/ogv-C2n4LvNa.png", websiteLink: "", order: 3, isActive: true },
    { _id: "c-4", name: "DOOLA", image: "/assets/DOOLA-BwowQigu.png", websiteLink: "https://doola.com", order: 4, isActive: true },
    { _id: "c-5", name: "VENUES", image: "/assets/VENUES-CXz5tN5L.png", websiteLink: "", order: 5, isActive: true },
    { _id: "c-6", name: "KORTE", image: "/assets/KORTE-D3466O8E.png", websiteLink: "https://korte.com", order: 6, isActive: true },
    { _id: "c-7", name: "Eatclub", image: "/assets/eatclub-Kr92Ly9u.png", websiteLink: "https://eatclub.com", order: 7, isActive: true },
    { _id: "c-8", name: "Town", image: "/assets/town-Byov5Sui.png", websiteLink: "", order: 8, isActive: true },
    { _id: "c-9", name: "Olanka", image: "/assets/olanka-C704RPQS.png", websiteLink: "https://olanka.com", order: 9, isActive: true },
    { _id: "c-10", name: "Nexlin", image: "/assets/nexlin-BRcx3pr3.png", websiteLink: "", order: 10, isActive: true },
    { _id: "c-11", name: "Aladal", image: "/assets/aladal-D3Ja3ziT.png", websiteLink: "", order: 11, isActive: true },
    { _id: "c-12", name: "Rich", image: "/assets/rich-CJPpOdtN.png", websiteLink: "", order: 12, isActive: true },
    { _id: "c-13", name: "Meven", image: "/assets/meven-DkVAU9li.png", websiteLink: "", order: 13, isActive: true },
    { _id: "c-14", name: "BD Hajj", image: "/assets/bdhajj-D468QQtK.png", websiteLink: "https://bdhajj.com", order: 14, isActive: true }
  ],
  themes: [
    {
      _id: "thm-1",
      websiteTitle: "BD Hajj & Umrah Agency Portal",
      slug: "bd-hajj-umrah-agency-portal",
      category: "Agency",
      price: 15000,
      discountPrice: 12000,
      websiteLink: "https://bdhajj.com",
      photo: "/assets/bdhajj-D468QQtK.png",
      popularBadge: true,
      featuredBadge: true,
      description: "Complete Hajj & Umrah agency management system with package booking, pilgrim management, visa tracking, and automated SMS notifications.",
      features: [
        "Custom responsive design for desktop and mobile",
        "Package management and direct pilgrim booking system",
        "Integrated payment gateways (bKash, Nagad, Cards)",
        "Automated visa tracking and flight schedule dashboard",
        "SEO optimized architecture with fast loading speeds"
      ],
      createdAt: "2024-01-15T10:00:00.000Z"
    },
    {
      _id: "thm-2",
      websiteTitle: "Agro Infusion - Fresh Agro eCommerce",
      slug: "agro-infusion-fresh-agro-ecommerce",
      category: "E-Commerce",
      price: 18000,
      discountPrice: 14500,
      websiteLink: "https://agroinfusion.com",
      photo: "/assets/agroinfusion-Drvh30g_.png",
      popularBadge: true,
      featuredBadge: true,
      description: "Modern, high-converting organic food and agro product eCommerce platform with inventory management, cart, checkout, and order tracking.",
      features: [
        "Modern clean UI crafted specifically for organic produce",
        "Category filters, instant live search, and stock tracking",
        "Instant checkout with cash on delivery and mobile banking",
        "Admin order management and invoice printing system",
        "SSL secured and 100% responsive"
      ],
      createdAt: "2024-02-10T10:00:00.000Z"
    },
    {
      _id: "thm-3",
      websiteTitle: "Corporate Brand & Business Portfolio",
      slug: "corporate-brand-business-portfolio",
      category: "Business",
      price: 12000,
      discountPrice: 9500,
      websiteLink: "https://okobiz.com",
      photo: "/assets/right-img-DsJocw4s.png",
      popularBadge: true,
      featuredBadge: false,
      description: "High-impact corporate portfolio with service catalog, company presentation, client testimonials, and contact lead capture system.",
      features: [
        "Sleek dark mode aesthetics with subtle animations",
        "Interactive service showcase with expandable details",
        "Case studies and clients testimonials section",
        "Direct WhatsApp and email lead capture integrations"
      ],
      createdAt: "2024-03-01T10:00:00.000Z"
    },
    {
      _id: "thm-4",
      websiteTitle: "Real Estate & Luxury Venues Booking",
      slug: "real-estate-luxury-venues-booking",
      category: "Booking",
      price: 22000,
      discountPrice: 18000,
      websiteLink: "https://venues.okobiz.com",
      photo: "/assets/VENUES-CXz5tN5L.png",
      popularBadge: false,
      featuredBadge: true,
      description: "Property and event venue reservation portal featuring date scheduling, room catalogs, pricing calculators, and interactive location maps.",
      features: [
        "Visual venue gallery and room specification sheets",
        "Real-time calendar booking and availability checker",
        "Google Maps integration with neighborhood highlights",
        "Multi-currency support and customer review module"
      ],
      createdAt: "2024-03-20T10:00:00.000Z"
    },
    {
      _id: "thm-5",
      websiteTitle: "Food & Restaurant Order App - EatClub",
      slug: "food-restaurant-order-app-eatclub",
      category: "Food",
      price: 16000,
      discountPrice: 13000,
      websiteLink: "https://eatclub.okobiz.com",
      photo: "/assets/eatclub-Kr92Ly9u.png",
      popularBadge: true,
      featuredBadge: false,
      description: "Full-featured restaurant menu, table reservation, and home delivery order application with kitchen order ticketing.",
      features: [
        "Categorized digital food menu with dietary tags",
        "Interactive cart with add-on toppings selection",
        "Delivery zone calculation and live order status",
        "Mobile-first app-like progressive web experience"
      ],
      createdAt: "2024-04-05T10:00:00.000Z"
    },
    {
      _id: "thm-6",
      websiteTitle: "Tech & Software SaaS Presentation",
      slug: "tech-software-saas-presentation",
      category: "Technology",
      price: 14000,
      discountPrice: 11000,
      websiteLink: "https://tech.okobiz.com",
      photo: "/assets/website-app-DOXr3sR7.webp",
      popularBadge: false,
      featuredBadge: true,
      description: "Cutting-edge SaaS landing page with feature deep-dives, interactive pricing toggles, integration ecosystem badges, and demo requests.",
      features: [
        "SaaS product walkthrough and feature tabs",
        "Monthly vs Annual pricing toggle calculator",
        "Modern dark UI with glowing tech badges",
        "Lead scoring and direct CRM integrations"
      ],
      createdAt: "2024-04-18T10:00:00.000Z"
    }
  ],
  blogs: [
    {
      _id: "blg-1",
      title: "Why Modern Businesses Need Custom Website & Mobile App Development",
      slug: "why-modern-businesses-need-custom-website-mobile-app-development",
      content: "In today's fast-paced digital ecosystem, off-the-shelf templates rarely capture the unique essence of a growing brand. Custom web and mobile app development allows organizations to engineer digital touchpoints tailored specifically to their client journeys, ensuring maximum conversion and retention.",
      category: "Web Development",
      author: "Md. Sorower Jahan",
      photo: "/assets/website-app-DOXr3sR7.webp",
      createdAt: "2024-03-12T08:30:00.000Z",
      commentsCount: 4,
      isPublished: true
    },
    {
      _id: "blg-2",
      title: "Maximizing ROI with Targeted Digital Marketing and Pixel Tracking",
      slug: "maximizing-roi-with-targeted-digital-marketing-and-pixel-tracking",
      content: "Digital marketing is no longer about blindly spending advertising budget across broad channels. In 2024, data-driven targeting via Facebook Pixel, Google Tag Manager, and Demand-Side Platforms (DSP) allows brands to trace every single dollar back to revenue.",
      category: "Digital Marketing",
      author: "Anowar Hossain",
      photo: "/assets/seo-C2Lrhrz-.webp",
      createdAt: "2024-03-22T14:15:00.000Z",
      commentsCount: 2,
      isPublished: true
    },
    {
      _id: "blg-3",
      title: "The Art of Visual Storytelling: Motion Graphics & Brand Identity",
      slug: "the-art-of-visual-storytelling-motion-graphics-brand-identity",
      content: "In a world of short attention spans, static visuals alone are often ignored. Dynamic motion graphics, 3D modeling, and cohesive brand identities capture attention within the first 3 seconds, conveying complex ideas effortlessly.",
      category: "Graphics Solution",
      author: "Sumiya Siddiqua",
      photo: "/assets/graphic-CV7N5QQ5.webp",
      createdAt: "2024-04-02T11:00:00.000Z",
      commentsCount: 6,
      isPublished: true
    }
  ],
  team: [
    { _id: "tm-1", name: "Md. Sorower Jahan", designation: "CEO", image: "/assets/CEO-0fmQDjG-.webp", type: "team", order: 1 },
    { _id: "tm-2", name: "Yeasmin Ara", designation: "Founder & HR admin", image: "/assets/hr mam-DEUYuDH6.webp", type: "team", order: 2 },
    { _id: "tm-3", name: "Md. Nahiduzzaman", designation: "Head of Business Development", image: "/assets/nahid sir-HBNJJFiH.webp", type: "team", order: 3 },
    { _id: "tm-4", name: "MD. Ridoy Islam Nasim", designation: "Sr. Software Engineer", image: "/assets/nasim-lv8VX_nF.webp", type: "team", order: 4 },
    { _id: "tm-5", name: "Farhan Hassan Jabil", designation: "Software Engineer", image: "/assets/farhan-BeQWWmJ1.webp", type: "team", order: 5 },
    { _id: "tm-6", name: "Ifshad Sharan", designation: "Software Engineer", image: "/assets/ifshad-Bui8Kg56.webp", type: "team", order: 6 },
    { _id: "tm-7", name: "Al Mamon", designation: "Software Engineer", image: "/assets/mamon-BuE-A5fh.webp", type: "team", order: 7 },
    { _id: "tm-8", name: "Nowrin Islam", designation: "Associate Software Engineer", image: "/assets/nowrin-BZB-MTca.webp", type: "team", order: 8 },
    { _id: "tm-9", name: "Anowar Hossain", designation: "Digital Marketer", image: "/assets/anwar-CoNwu0Ld.webp", type: "team", order: 9 },
    { _id: "tm-10", name: "Sumiya Siddiqua", designation: "Motion & Graphic Designer", image: "/assets/sumaiya-z9J32P0W.webp", type: "team", order: 10 },
    { _id: "adv-1", name: "Subir Dewan", designation: "Legal Advisor", image: "/assets/advisor-1-DYoVYteC.jpg", type: "advisor", order: 11 },
    { _id: "adv-2", name: "A.K.M Ahasunuddin", designation: "Legal Advisor", image: "/assets/advisor-2-DHZ2dHIJ.jpg", type: "advisor", order: 12 }
  ],
};
