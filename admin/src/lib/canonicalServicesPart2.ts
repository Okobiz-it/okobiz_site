import type { CanonicalService } from "./canonicalServicesTypes";

export const CANONICAL_SERVICES_PART2: CanonicalService[] = [
  {
    _id: "srv-app-dev",
    title: "App Development",
    slug: "app-development",
    isActive: true,
    shortDesc: "Native and cross-platform mobile apps for iOS and Android engineered for flawless speed and user engagement.",
    fullDesc: "We build intuitive, high-performance mobile applications utilizing Flutter, React Native, Swift, and Kotlin, delivering seamless experiences from idea to App Store & Play Store.",
    icon: "Smartphone",
    image: "/assets/website-app-DOXr3sR7.webp",
    thumbnail: "/assets/website-app-DOXr3sR7.webp",
    bannerImage: "/assets/website-app-DOXr3sR7.webp",
    bannerSubtitle: "Native iOS & Android mobile applications engineered for high performance",
    mediaType: "image",
    images: ["/assets/website-app-DOXr3sR7.webp"],
    order: 3,
    features: [
      "Native iOS (Swift) & Android (Kotlin) development",
      "Cost-effective Cross-Platform Flutter & React Native builds",
      "Push notifications, offline caching & geolocation tracking",
      "Full App Store & Google Play Store submission handling"
    ],
    whyChooseUs: [
      { title: "60 FPS Fluid UI/UX", desc: "Micro-interactions and butter-smooth transitions designed for high retention." },
      { title: "Secure Cloud Sync", desc: "End-to-end encrypted APIs with robust offline SQLite/Realm storage." },
      { title: "Store Acceptance Guarantee", desc: "We guide your application through Apple App Store and Google Play guidelines." }
    ],
    techStack: ["Flutter", "React Native", "Swift", "Kotlin", "Firebase", "Node.js"],
    pricingPlans: [
      {
        name: "MVP Mobile App",
        price: 45000,
        discountPrice: 38000,
        period: "One-Time Setup",
        badge: "Startup",
        description: "Essential cross-platform mobile app for iOS and Android.",
        features: ["Flutter / React Native Build", "Authentication & User Profile", "Push Notifications", "App Store Submission Assistance"],
        isPopular: false
      },
      {
        name: "Full Commercial App",
        price: 85000,
        discountPrice: 75000,
        period: "One-Time Setup",
        badge: "Most Popular",
        description: "Feature-complete commercial app with payment gateway and backend dashboard.",
        features: ["Custom Cloud Backend & Admin Panel", "Payment Gateway & In-App Purchases", "Real-Time Chat & Geolocation", "3 Months Post-Launch Support"],
        isPopular: true
      }
    ],
    amenities: [
      {
        id: "ios-native",
        title: "iOS Mobile Applications",
        tagline: "Native Swift & Apple Ecosystem Perfection",
        description: "High-end native iOS applications designed meticulously to Apple Human Interface Guidelines, leveraging Swift, SwiftUI, and native device capabilities.",
        image: "/assets/website-app-DOXr3sR7.webp",
        features: [
          "Bespoke Swift & SwiftUI Architecture",
          "Apple Pay, Face ID & Biometric Authentication",
          "Core Data & CloudKit Offline Synchronization",
          "Full App Store Submission & Certification"
        ],
        techStack: ["Swift", "SwiftUI", "Xcode", "CocoaPods", "Firebase"],
        pricingPlans: [
          {
            name: "Native iOS Essential",
            price: 50000,
            discountPrice: 44000,
            period: "One-Time Setup",
            badge: "Standard",
            description: "High performance native iOS application for boutique products.",
            features: ["Custom SwiftUI Layouts", "API Integration", "Push Notifications", "App Store Publish"],
            isPopular: false
          },
          {
            name: "Enterprise iOS Suite",
            price: 95000,
            discountPrice: 85000,
            period: "One-Time Setup",
            badge: "Pro",
            description: "Complex native iOS app with offline database and real-time syncing.",
            features: ["Advanced Apple Frameworks", "Offline First Sync", "In-App Purchases", "3 Months Dedicated Support"],
            isPopular: true
          }
        ]
      },
      {
        id: "android-native",
        title: "Android Mobile Applications",
        tagline: "Modern Kotlin & Material You Architecture",
        description: "Robust Android applications built with modern Kotlin and Jetpack Compose, optimized to run smoothly across thousands of diverse Android device form factors.",
        image: "/assets/website-app-DOXr3sR7.webp",
        features: [
          "Kotlin & Jetpack Compose Modern Architecture",
          "Google Play Services, Maps & Biometrics",
          "Background Worker & Battery Efficient Tasks",
          "Google Play Console Setup & Compliance"
        ],
        techStack: ["Kotlin", "Jetpack Compose", "Android SDK", "Room DB"],
        pricingPlans: [
          {
            name: "Native Android Essential",
            price: 45000,
            discountPrice: 40000,
            period: "One-Time Setup",
            badge: "Standard",
            description: "Clean Kotlin app with reactive UI and robust networking.",
            features: ["Jetpack Compose UI", "REST API Sync", "Play Store Upload", "1 Month Support"],
            isPopular: false
          },
          {
            name: "Enterprise Android Suite",
            price: 88000,
            discountPrice: 78000,
            period: "One-Time Setup",
            badge: "Pro",
            description: "Full-scale Android application engineered for heavy concurrent usage.",
            features: ["Offline Room Database", "Payment Gateway & Map Tracking", "Multi-Language Support", "3 Months Support"],
            isPopular: true
          }
        ]
      },
      {
        id: "cross-platform",
        title: "Cross-Platform Mobile Apps",
        tagline: "Single Codebase for iOS & Android via Flutter & React Native",
        description: "The ideal balance of cost, speed, and performance: launch on both the Apple App Store and Google Play simultaneously with a single unified codebase.",
        image: "/assets/website-app-DOXr3sR7.webp",
        features: [
          "Unified Flutter / React Native Codebase",
          "60+ FPS Near-Native Performance",
          "Over 40% Reduction in Development Timeline",
          "Simultaneous iOS & Android Store Releases"
        ],
        techStack: ["Flutter", "React Native", "Dart", "TypeScript"],
        pricingPlans: [
          {
            name: "Dual-Platform Launchpad",
            price: 48000,
            discountPrice: 42000,
            period: "One-Time Setup",
            badge: "Most Popular",
            description: "Launch on both iOS & Android with a shared high-performance codebase.",
            features: ["Single Unified Codebase", "Both Stores Submission", "Push Notifications", "2 Months Support"],
            isPopular: true
          },
          {
            name: "Enterprise Dual-Platform",
            price: 92000,
            discountPrice: 82000,
            period: "One-Time Setup",
            badge: "Elite",
            description: "Complex app with custom native bridge plugins and enterprise security.",
            features: ["Custom Native Modules", "Real-Time WebSockets", "Automated CI/CD", "4 Months Support"],
            isPopular: false
          }
        ]
      }
    ]
  },
  {
    _id: "srv-digital-marketing",
    title: "Digital Marketing",
    slug: "digital-marketing",
    isActive: true,
    shortDesc: "Data-driven marketing campaigns, SEO mastery, and high-ROAS paid advertising that convert traffic into loyal clients.",
    fullDesc: "Accelerate your revenue with full-funnel digital marketing: technical search engine optimization, laser-targeted Meta & Google ads, social media management, and high-impact copywriting.",
    icon: "TrendingUp",
    image: "/assets/website-app-DOXr3sR7.webp",
    thumbnail: "/assets/website-app-DOXr3sR7.webp",
    bannerImage: "/assets/website-app-DOXr3sR7.webp",
    bannerSubtitle: "Data-driven growth strategies, SEO mastery, and laser-targeted advertising",
    mediaType: "image",
    images: ["/assets/website-app-DOXr3sR7.webp"],
    order: 4,
    features: [
      "Laser-targeted Meta (Facebook/Instagram) advertising",
      "High-intent Google Ads & Search Engine Marketing (SEM)",
      "Technical, On-Page & Off-Page SEO for organic supremacy",
      "Actionable ROI reporting with weekly metric breakdowns"
    ],
    whyChooseUs: [
      { title: "ROAS Focused", desc: "Every campaign is optimized for return on ad spend and verified lead generation." },
      { title: "Conversion Copywriting", desc: "Engaging creatives and ad copy crafted specifically to ignite buyer action." },
      { title: "Transparent Telemetry", desc: "Clear live dashboards displaying click costs, conversions, and customer acquisition cost." }
    ],
    techStack: ["Google Ads", "Meta Ads Manager", "Google Analytics 4", "Semrush", "Ahrefs"],
    pricingPlans: [
      {
        name: "Starter Growth Retainer",
        price: 18000,
        discountPrice: 15000,
        period: "/ Month",
        badge: "Starter",
        description: "Essential social media presence and foundational paid campaign setup.",
        features: ["12 Custom Monthly Creatives", "2 Paid Ad Campaigns Managed", "Audience Targeting & Retargeting", "Monthly Performance Report"],
        isPopular: false
      },
      {
        name: "High-Growth Scale Retainer",
        price: 35000,
        discountPrice: 30000,
        period: "/ Month",
        badge: "Most Popular",
        description: "Omnichannel Meta + Google ads with advanced conversion rate optimization.",
        features: ["24 Custom Creatives & Reels", "Meta + Google Ads Optimization", "Full Funnel A/B Testing", "Bi-Weekly Strategy Calls"],
        isPopular: true
      }
    ],
    amenities: [
      {
        id: "seo-optimization",
        title: "Search Engine Optimization (SEO)",
        tagline: "Dominating Organic Rankings & High-Intent Google Search",
        description: "Comprehensive SEO strategies that position your website at the top of Google results for high-intent keywords, driving qualified organic traffic without ongoing ad costs.",
        image: "/assets/website-app-DOXr3sR7.webp",
        features: [
          "Technical Site Audit & Core Web Vitals Optimization",
          "In-Depth Competitor & Commercial Keyword Research",
          "High-Domain Authority White-Hat Backlink Strategy",
          "Local SEO & Google Business Profile Optimization"
        ],
        pricingPlans: [
          {
            name: "Local SEO Sprint",
            price: 16000,
            discountPrice: 13000,
            period: "/ Month",
            badge: "Local",
            description: "Dominate local searches and capture nearby customers.",
            features: ["Google Business Profile Optimization", "On-Page Keyword Tuning", "Citation Building", "Monthly Ranking Report"],
            isPopular: false
          },
          {
            name: "National Organic Domination",
            price: 32000,
            discountPrice: 28000,
            period: "/ Month",
            badge: "Most Popular",
            description: "Full-scale national SEO targeting high-competition commercial keywords.",
            features: ["Comprehensive Technical Audit", "High-Authority Link Building", "Content Strategy & Optimization", "Bi-Weekly Progress Reports"],
            isPopular: true
          }
        ]
      },
      {
        id: "meta-advertising",
        title: "Meta & Social Advertising",
        tagline: "Laser-Targeted Facebook & Instagram Ads with Proven ROAS",
        description: "Stop wasting ad spend. We engineer creative ad copy, motion reels, and precise audience targeting funnels that turn cold viewers into eager paying customers.",
        image: "/assets/website-app-DOXr3sR7.webp",
        features: [
          "Deep Audience Persona & Interest Modeling",
          "High-Converting Video Hooks & Carousel Creatives",
          "CAPI & Pixel Conversion Tracking Infrastructure",
          "Dynamic Retargeting & LTV Funnel Expansion"
        ],
        pricingPlans: [
          {
            name: "Campaign Launch",
            price: 15000,
            discountPrice: 12000,
            period: "/ Month",
            badge: "Starter",
            description: "Setup and daily management of targeted Meta ad funnels.",
            features: ["Up to $1,000 Ad Spend Managed", "8 High-Converting Creatives", "Audience Research", "Weekly Optimization"],
            isPopular: false
          },
          {
            name: "Scale Master Pro",
            price: 30000,
            discountPrice: 25000,
            period: "/ Month",
            badge: "Most Popular",
            description: "Aggressive scaling with continuous creative refreshes and retargeting.",
            features: ["Up to $5,000 Ad Spend Managed", "16 Creatives & Video Reels", "Dynamic Retargeting Funnels", "Conversion Rate Optimization"],
            isPopular: true
          }
        ]
      },
      {
        id: "google-ads",
        title: "Google Ads & PPC Campaigns",
        tagline: "Capture Immediate High-Intent Commercial Buyers",
        description: "Position your business in front of customers actively searching to buy your services with targeted Google Search, Display, Shopping, and YouTube Ads.",
        image: "/assets/website-app-DOXr3sR7.webp",
        features: [
          "High-Intent Search & Negative Keyword Sculpting",
          "Landing Page Conversion Rate Optimization (CRO)",
          "Google Shopping & Performance Max Campaigns",
          "Strict Cost-Per-Acquisition (CPA) Control"
        ],
        pricingPlans: [
          {
            name: "Google Search Core",
            price: 18000,
            discountPrice: 15000,
            period: "/ Month",
            badge: "Direct",
            description: "Targeted Search campaigns capturing high-intent prospects.",
            features: ["Keyword Architecture & Negatives", "Ad Copy A/B Testing", "Conversion Tracking", "Monthly Performance Audit"],
            isPopular: false
          },
          {
            name: "Performance Max Suite",
            price: 35000,
            discountPrice: 30000,
            period: "/ Month",
            badge: "Most Popular",
            description: "Multi-channel Google dominance across Search, YouTube & Display.",
            features: ["P-Max & YouTube Ads", "Dedicated Landing Page Review", "Advanced Remarketing", "Real-Time Analytics Dashboard"],
            isPopular: true
          }
        ]
      }
    ]
  },
  {
    _id: "srv-ad-media",
    title: "Ad Media",
    slug: "ad-media",
    isActive: true,
    shortDesc: "Captivating TV commercials (TVC), digital video commercials (OVC), and 3D motion graphics that leave an indelible impression.",
    fullDesc: "High-production ad media, cinematic commercials, dynamic motion animations, and corporate video reels that captivate audiences and elevate your brand storytelling.",
    icon: "Film",
    image: "/assets/website-app-DOXr3sR7.webp",
    thumbnail: "/assets/website-app-DOXr3sR7.webp",
    bannerImage: "/assets/website-app-DOXr3sR7.webp",
    bannerSubtitle: "Cinematic TV commercials, digital OVCs, and 3D motion graphic productions",
    mediaType: "video",
    images: ["/assets/website-app-DOXr3sR7.webp"],
    order: 5,
    features: [
      "Television Commercials (TVC) & Broadcast Productions",
      "Online Video Commercials (OVC) for Social & Web",
      "2D/3D Motion Graphics & Product Explainer Videos",
      "End-to-end Scriptwriting, Shooting, Sound & Color Grading"
    ],
    whyChooseUs: [
      { title: "Cinematic Equipment", desc: "4K/6K cinema cameras, prime lenses, drone cinematography, and studio lighting." },
      { title: "Compelling Scripts", desc: "Narrative scripts tailored to emotional resonance and strong commercial call-to-action." },
      { title: "Post-Production Excellence", desc: "Industry-standard DaVinci color grading, Foley sound engineering, and visual effects." }
    ],
    techStack: ["DaVinci Resolve", "Adobe Premiere Pro", "After Effects", "Blender", "Cinema 4D"],
    pricingPlans: [
      {
        name: "Social OVC Package",
        price: 35000,
        discountPrice: 30000,
        period: "Per Video",
        badge: "Digital",
        description: "High-impact 30-60 second promotional video optimized for social media.",
        features: ["Script & Concept Development", "Professional 4K Studio Shoot", "Motion Graphics & Subtitles", "Sound Design & Music License"],
        isPopular: false
      },
      {
        name: "Broadcast TVC / Flagship",
        price: 95000,
        discountPrice: 85000,
        period: "Per Production",
        badge: "Cinematic",
        description: "Full-scale commercial production with actors, location scouting, and broadcast grading.",
        features: ["Full Creative Direction & Storyboard", "Multi-Location Cinema Shoot", "Professional Voiceover & Soundstage", "Mastered for TV & Cinema Screens"],
        isPopular: true
      }
    ],
    adMediaHighlights: [
      {
        title: "Television Commercials (TVC)",
        category: "Broadcast TVC",
        description: "High-concept broadcast television commercials crafted with cinema cameras, top talent, and evocative brand narratives."
      },
      {
        title: "Online Video Commercials (OVC)",
        category: "Digital OVC",
        description: "Pacing-optimized digital video ads designed to stop the scroll on Facebook, Instagram, YouTube, and TikTok within the first 3 seconds."
      },
      {
        title: "2D & 3D Motion Graphics",
        category: "Visual Effects",
        description: "Dynamic product visualization, animated logo reveals, and explanatory animations transforming complex ideas into visual wonder."
      },
      {
        title: "Corporate Brand Documentaries",
        category: "Brand Storytelling",
        description: "Authentic founder stories, corporate milestone retrospectives, and facility walkthroughs that establish unassailable market trust."
      }
    ]
  },
  {
    _id: "srv-event-management",
    title: "Event Management",
    slug: "event-management",
    isActive: true,
    shortDesc: "Comprehensive event curation, corporate summits, product launches, gala nights, and immersive stage production.",
    fullDesc: "Flawless execution for corporate conferences, tech summits, brand activations, and gala ceremonies with end-to-end stagecraft, audiovisual production, and guest management.",
    icon: "Calendar",
    image: "/assets/website-app-DOXr3sR7.webp",
    thumbnail: "/assets/website-app-DOXr3sR7.webp",
    bannerImage: "/assets/website-app-DOXr3sR7.webp",
    bannerSubtitle: "World-class corporate summits, product launches, and gala event management",
    mediaType: "image",
    images: ["/assets/website-app-DOXr3sR7.webp"],
    order: 6,
    features: [
      "End-to-End Corporate Summits & Annual Conferences",
      "Product Launch Galas & VIP Networking Dinners",
      "State-of-the-art Sound, Lighting, LED Walls & Stagecraft",
      "Attendee Badging, Registration Systems & Security Protocols"
    ],
    whyChooseUs: [
      { title: "Zero-Failure Execution", desc: "Meticulous run-of-show choreography ensuring your executive schedule proceeds without a glitch." },
      { title: "Bespoke Stagecraft & Tech", desc: "Custom-built stage sets, curved LED displays, dynamic lighting, and crystal-clear acoustic design." },
      { title: "Full Turnkey Coordination", desc: "From venue booking and catering to AV production, artist bookings, and post-event media." }
    ],
    techStack: ["Live Production", "LED Video Walls", "DMX Lighting", "Multi-Cam Live Streaming"],
    pricingPlans: [
      {
        name: "Corporate Seminar & Workshop",
        price: 50000,
        discountPrice: 42000,
        period: "Per Event",
        badge: "Corporate",
        description: "Seamless half-day or full-day corporate seminars for up to 150 guests.",
        features: ["Venue Setup & Stage Backdrop", "Standard PA Sound & Wireless Mics", "Guest Registration & Badging", "Event Photography Coverage"],
        isPopular: false
      },
      {
        name: "Grand Gala & Product Launch",
        price: 150000,
        discountPrice: 130000,
        period: "Per Event",
        badge: "Flagship",
        description: "Spectacular product reveal and gala celebration for up to 500+ attendees.",
        features: ["Custom Stage & High-Def LED Wall", "Concert-Grade Sound & Theatrical Lights", "Live Multi-Camera Streaming", "Full Production Crew & Security"],
        isPopular: true
      }
    ],
    eventHighlights: [
      {
        title: "Corporate Conferences & Tech Summits",
        type: "Corporate Summit",
        description: "Multi-track conferences with keynotes, breakout sessions, attendee registration, and seamless stage AV coordination."
      },
      {
        title: "Product Launch Galas & Reveals",
        type: "Product Launch",
        description: "High-drama product unveilings featuring laser choreography, synchronized LED reveals, and VIP media management."
      },
      {
        title: "Exhibition Booths & Trade Shows",
        type: "Expo Booths",
        description: "Custom fabrication and experiential booth architecture that makes your brand the most visited stall at any trade expo."
      },
      {
        title: "Annual Galas & Award Ceremonies",
        type: "Gala Night",
        description: "Memorable celebratory evenings with banquet dining, entertainment choreography, custom trophies, and stage pyrotechnics."
      }
    ]
  }
];
