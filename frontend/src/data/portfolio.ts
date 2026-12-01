/**
 * ─────────────────────────────────────────────────────────────
 *  SINGLE SOURCE OF TRUTH for all professional information.
 *  Everything here comes from Israt Jahan's resume.
 *  Empty strings ("") are hidden automatically in the UI, so you
 *  can fill them in later without touching any component.
 * ─────────────────────────────────────────────────────────────
 */

export type Project = {
  id: string;
  name: string;
  tagline: string;
  stack: string[];
  highlights: string[];
  repo: string; // "" = hidden
  demo: string; // "" = hidden
  realm: "synapse" | "prism" | "undercore" | "vault";
};

export const profile = {
  name: "Israt Jahan",
  title: "Software Engineer | Full-Stack Developer | AI/ML Enthusiast",
  location: "Chittagong, Bangladesh",
  email: "ijisrat5@gmail.com",
  phone: "+8801783864770",
  showPhone: false, // set true to display the phone number on the site
  github: "https://github.com/IsratJahan09",
  linkedin: "https://linkedin.com/in/isratjahan099",
  resumeUrl: process.env.NEXT_PUBLIC_RESUME_URL || `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/Israt_Jahan_Resume.pdf`,
  summary:
    "Computer Science and Engineering student at East Delta University (CGPA 3.58/4.00) who builds full-stack and AI-powered applications — from a sentiment-aware RAG system for competitor intelligence (accepted at MIET 2026, Springer Nature LNNS) to cross-platform learning apps. Competitive programmer with 1300+ problems solved and an ICPC 2024 Dhaka Regional contestant.",
  /** Optional. Add a sentence about what you're looking for (e.g. role type). Hidden while empty. */
  goals: "",
};

export const education = [
  {
    school: "East Delta University",
    degree: "B.Sc. in Computer Science and Engineering",
    period: "Sep 2022 – Sep 2026",
    cgpa: "3.58 / 4.00",
    notes: [
      "Recipient of the BOT Scholarship for Academic Excellence",
      "Dean's List honoree",
    ],
  },
];

export const skills = {
  languages: ["C/C++", "Python", "JavaScript", "SQL"],
  frontend: ["React", "React Native", "HTML", "CSS", "Bootstrap", "Flutter"],
  backend: ["Django", "FastAPI", "Node.js", "REST APIs", "Supabase"],
  databases: ["MySQL", "MongoDB"],
  aiml: ["Machine Learning", "RAG", "FAISS", "Transformers (MiniLM, RoBERTa)", "OpenAI API"],
  tools: ["Git", "GitHub", "Postman", "Streamlit", "MS Excel"],
};

export const projects: Project[] = [
  {
    id: "rag-analyzer",
    name: "Product Hunt RAG Analyzer",
    tagline: "Competitor intelligence from Product Hunt reviews using retrieval-augmented generation.",
    stack: ["Python", "FAISS", "MiniLM", "RoBERTa", "FastAPI", "Streamlit"],
    highlights: [
      "Built a RAG system that analyzes Product Hunt competitors and turns review data into actionable insights.",
      "Implemented semantic search with FAISS embeddings to retrieve relevant product feedback and reviews.",
      "Generates sentiment insights, feature-gap analysis and competitor positioning reports.",
    ],
    repo: "https://github.com/IsratJahan09/Product-Hunt-RAG-Analyzer",
    demo: "",
    realm: "synapse",
  },
  {
    id: "coaching-guru",
    name: "AI Coaching Guru",
    tagline: "AI-powered, cross-platform learning platform.",
    stack: ["React Native", "OpenAI API"],
    highlights: [
      "Cross-platform AI learning app enabling course creation with LLM-automated quiz and flashcard generation.",
      "Progress-tracking dashboards surfacing learning patterns and completion rates.",
    ],
    repo: "https://github.com/IsratJahan09/Coaching_Guru",
    demo: "",
    realm: "prism",
  },
  {
    id: "edubridge",
    name: "EduBridge (Video Bridge)",
    tagline: "Open-source learning platform with a Bengali-first UI.",
    stack: ["Flutter", "Supabase", "REST API"],
    highlights: [
      "Open-source education platform with a dual-mode learner/contributor system and REST API integration.",
      "Bengali-first UI to improve accessibility for local users.",
    ],
    repo: "https://github.com/IsratJahan09/ode-to-code",
    demo: "",
    realm: "prism",
  },
  {
    id: "django-ecommerce",
    name: "Django E-commerce Application",
    tagline: "E-commerce web application built with Django.",
    stack: ["Python", "Django"],
    // Highlights derived from the repo's code (store app: models + URL routes).
    highlights: [
      "Product catalogue, shopping cart and checkout flow built as a Django app with server-rendered templates.",
      "Relational data model for customers, products, orders, order items and shipping addresses.",
      "Cart updates and order processing handled through dedicated Django views (update_item, process_order).",
    ],
    repo: "https://github.com/IsratJahan09/Ecommerce-Site",
    demo: "",
    realm: "undercore",
  },
];

export const publications = [
  {
    title:
      "Reducing Hallucination in LLM-Based Competitor Intelligence Using Sentiment-Aware RAG on Product Hunt Data",
    venue: "MIET 2026 — Springer Nature LNNS",
    status: "Accepted",
    url: "", // ✏️ add DOI / publisher link once available
    plain:
      "Large language models can state confident but unsupported facts ('hallucinations'). This work grounds competitor analysis in retrieved Product Hunt reviews and adds sentiment awareness to the retrieval step, aiming to keep generated insights faithful to real user feedback.",
  },
];

export const competitive = {
  solved: "1300+",
  summary: "Solving competitive programming problems since 2023 to sharpen data structures and algorithms.",
  contests: [
    "ICPC 2024 Dhaka Regional (2500+ teams)",
    "ICPC 2023 Preliminary Contest",
    "PU CSE IT Fest Programming Contest 2024 — Premier University, Chattogram",
    "EDU Inter University Programming Contest 2024 — East Delta University",
    "EDU Engineering Day Contest 2025",
  ],
};

export const achievements = [
  { title: "First Runner-up — Learnathon 3.0", org: "Geeky Solutions", date: "Apr 2025" },
  { title: "Champion — EDU Inter University Engineering Day Olympiad", org: "East Delta University", date: "Oct 2022" },
  { title: "BOT Scholarship for Academic Excellence", org: "East Delta University", date: "" },
  { title: "Dean's List", org: "East Delta University", date: "" },
];

export const experience = [
  {
    role: "Trainee — Learnathon 3.0",
    org: "Geeky Solutions · Brain Station 23",
    period: "Jan 2025 – Apr 2025",
    points: [
      "Software development training in project management and industry best practices.",
      "Delivered team projects under mentorship, applying engineering concepts to real-world cross-platform scenarios.",
    ],
  },
  {
    role: "Treasurer — EDU Computer Club",
    org: "East Delta University",
    period: "Oct 2023 – Present",
    points: [
      "Promotes programming culture and technical skill-building.",
      "Mentors members and supports coding competitions and workshops.",
    ],
  },
];

/** Certificates: add { title, issuer, url } entries. Section hides while empty. */
export const certificates: { title: string; issuer: string; url: string }[] = [];

export const timeline = [
  { date: "Sep 2022", title: "Began B.Sc. CSE", detail: "East Delta University, Chattogram." },
  { date: "Oct 2022", title: "Olympiad Champion", detail: "EDU Inter University Engineering Day Olympiad." },
  { date: "2023", title: "Competitive programming journey begins", detail: "Now 1300+ problems solved." },
  { date: "2023", title: "ICPC Preliminary", detail: "First ICPC participation." },
  { date: "Oct 2023", title: "Treasurer, EDU Computer Club", detail: "Mentoring members, running workshops & contests." },
  { date: "2024", title: "ICPC Dhaka Regional", detail: "Competed against 2500+ teams." },
  { date: "Jan–Apr 2025", title: "Learnathon 3.0", detail: "Geeky Solutions × Brain Station 23 — First Runner-up." },
  { date: "2026", title: "Research accepted at MIET 2026", detail: "Sentiment-aware RAG to reduce LLM hallucination (Springer Nature LNNS)." },
  { date: "Sep 2026", title: "B.Sc. completion", detail: "CGPA 3.58/4.00 · BOT Scholarship · Dean's List." },
];
