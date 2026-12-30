export const CATEGORIES = [
  { name: "Real Estate", slug: "real-estate", tagline: "Architecture in stillness", description: "Property showcases, architectural portfolios and spatial storytelling driven by cinematic imagery." },
  { name: "Food & Restaurant", slug: "food-restaurant", tagline: "Craft, appetite and ritual", description: "Editorial menus, chef portfolios and atmospheric hospitality concepts." },
  { name: "Portfolio", slug: "portfolio", tagline: "Work that commands attention", description: "Designer, architect and studio folios with bold indexing and kinetic grids." },
  { name: "Automotive", slug: "automotive", tagline: "Proportion and velocity", description: "Vehicle configurators, launch films and heritage motorsport storytelling." },
  { name: "3D & Interactive", slug: "3d-interactive", tagline: "Dimension beyond the screen", description: "WebGL sculpture, spatial canvases and tactile real-time worlds." },
  { name: "Fashion & E-commerce", slug: "fashion-ecommerce", tagline: "Editorial commerce in motion", description: "Runway lookbooks, luxury flagship stores and art-directed commerce." },
  { name: "Travel & Hospitality", slug: "travel-hospitality", tagline: "Journeys before departure", description: "Retreats, resorts and destinations told through layered parallax landscapes." },
  { name: "Agency & Creative", slug: "agency-creative", tagline: "Studios with a pulse", description: "Experimental agency sites, kinetic identities and unapologetic typography." },
  { name: "SaaS & Technology", slug: "saas-technology", tagline: "Complex product, clear story", description: "Product launches, cloud platforms and conversion-focused SaaS systems." },
  { name: "AI Products", slug: "ai-products", tagline: "Intelligence with elegance", description: "AI model studios, workflow builders and intelligent interface concepts." },
  { name: "Finance", slug: "finance", tagline: "Trust through precision", description: "Private capital, treasury tools and institutional fintech experiences." },
  { name: "Health & Wellness", slug: "health-wellness", tagline: "Interfaces at resting pace", description: "Clinics, longevity studios and calm habit-forming digital rituals." },
  { name: "Landing Pages", slug: "landing-pages", tagline: "One story, one goal", description: "High-craft product launches, conversion narratives and campaign pages." },
  { name: "Dashboards", slug: "dashboards", tagline: "Data with rhythm and clarity", description: "Analytics workspaces, command centers and modular KPI interfaces." },
] as const;

export type CategoryName = (typeof CATEGORIES)[number]["name"];

export const MOTION_FILTERS = [
  "Scroll Animation",
  "Cinematic",
  "3D",
  "Interactive",
  "Typography",
  "Parallax",
  "Video Background",
  "Minimal",
  "Light",
  "Dark",
  "Retro",
  "Colorful",
] as const;

export type MotionFilter = (typeof MOTION_FILTERS)[number];

export const STYLES = [
  "Editorial",
  "Minimal",
  "Luxury",
  "Brutalist",
  "Futuristic",
  "Retro",
  "Organic",
  "Glassmorphic",
  "Swiss",
  "Artistic",
  "Bold",
] as const;

export type StyleName = (typeof STYLES)[number];

export const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "popular", label: "Popular" },
  { value: "newest", label: "Newest" },
  { value: "alphabetical", label: "Alphabetical" },
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number]["value"];

export const FORMATS = [
  { value: "website", label: "Websites", description: "Complete website & landing page concepts" },
  { value: "3d", label: "3D Experiences", description: "WebGL, Three.js and spatial interface concepts" },
  { value: "section", label: "Sections", description: "Modular heroes, grids, menus and pricing sections" },
  { value: "background", label: "Backgrounds", description: "Live ambient backgrounds you can customize fullscreen" },
] as const;

export type FormatKind = (typeof FORMATS)[number]["value"];

export const SERVICES = [
  {
    slug: "website-development",
    title: "Website Development",
    tagline: "High-performance websites built to convert.",
    description: "Bespoke marketing sites, e-commerce platforms and web apps engineered with Next.js, TypeScript and clean component architecture.",
    deliverables: ["Custom design & build", "Responsive across devices", "Performance & SEO foundations", "CMS-ready content architecture"],
    icon: "Globe",
    officialUrl: "https://rovaware.com/services/web-development",
  },
  {
    slug: "motion-websites",
    title: "Motion Websites",
    tagline: "Storytelling through choreography.",
    description: "Scroll-triggered narratives, kinetic typography, page transitions and micro-interactions that give your brand a memorable rhythm.",
    deliverables: ["GSAP & ScrollTrigger systems", "Framer Motion interfaces", "Smooth Lenis scrolling", "Reduced-motion support"],
    icon: "Sparkles",
    officialUrl: "https://rovaware.com/about/book-project",
  },
  {
    slug: "3d-experiences",
    title: "3D Experiences",
    tagline: "Interactive worlds in the browser.",
    description: "Real-time Three.js and React Three Fiber experiences, product configurators and WebGL brand storytelling optimized for the web.",
    deliverables: ["Custom Three.js / R3F scenes", "Product configurators", "GLSL shader treatments", "Mobile-conscious rendering"],
    icon: "Box",
    officialUrl: "https://rovaware.com/about/book-project",
  },
  {
    slug: "ui-ux",
    title: "UI/UX",
    tagline: "Interfaces that feel inevitable.",
    description: "Research-led product design, design systems and interactive prototypes grounded in usability, hierarchy and accessibility.",
    deliverables: ["UX architecture & flows", "High-fidelity UI design", "Design systems & tokens", "Interactive prototypes"],
    icon: "Layers",
    officialUrl: "https://rovaware.com/services/ui-ux-design",
  },
  {
    slug: "ai-integration",
    title: "AI Integration",
    tagline: "Practical intelligence inside real workflows.",
    description: "LLM-powered assistants, RAG search pipelines and intelligent automation integrated directly into your product and operations.",
    deliverables: ["Custom AI assistants", "RAG & semantic search", "Workflow automation", "API & model integration"],
    icon: "Bot",
    officialUrl: "https://rovaware.com/services/chatbot-integration",
  },
  {
    slug: "custom-software",
    title: "Custom Software",
    tagline: "Systems engineered around your business.",
    description: "Full-stack web applications, SaaS platforms, dashboards and business management systems tailored to your exact processes.",
    deliverables: ["Full-stack architecture", "Role-based dashboards", "Database & API design", "Cloud deployment"],
    icon: "Code2",
    officialUrl: "https://rovaware.com/services/web-development",
  },
] as const;

export const NAV_ITEMS = [
  { label: "Explore", href: "/explore" },
  { label: "Websites", href: "/websites" },
  { label: "Animations", href: "/animations" },
  { label: "3D Experiences", href: "/3d-experiences" },
  { label: "Games", href: "/game" },
  { label: "Sections", href: "/sections" },
  { label: "Backgrounds", href: "/backgrounds" },
  { label: "Collections", href: "/collections" },
  { label: "About RovaWare", href: "/about" },
];

export const BRAND_LINKS = {
  website: "https://rovaware.com/",
  bookProject: "https://rovaware.com/about/book-project",
  aboutOfficial: "https://rovaware.com/about",
  contactOfficial: "https://rovaware.com/about/contact",
  instagram: "https://www.instagram.com/rovaware_/",
  linkedin: "https://www.linkedin.com/company/rovaware/",
  x: "https://x.com/rovaware",
  youtube: "https://www.youtube.com/@RovaWareTechnologies",
  github: "https://github.com/rovaware",
  email: "support@rovaware.com",
  phoneDisplay: "+91 81091 01090",
  phoneHref: "tel:+918109101090",
  address: "Electronic City Phase I, Bengaluru, Karnataka 560100, India",
};
