import { Project } from "@/types";

export interface ArchitectureNodeSpec {
  id: string;
  layer: string;
  title: string;
  detail: string;
  tags: string[];
}

export interface ProjectCaseSpec {
  category: string;
  domainSlug: "genai-agents" | "computer-vision" | "ml-data" | "fullstack";
  stripe: string;
  accent: string;
  problem: string;
  solution: string;
  architectureSummary: string;
  contribution: string;
  outcomes: string[];
  nodes: ArchitectureNodeSpec[];
}

export interface ParsedProjectMarkdown {
  overview: string[];
  features: string[];
  technical: string[];
  extraNotes: string[];
}

const VERIFIED_CASE_SPECS: Record<string, ProjectCaseSpec> = {
  askio: {
    category: "Tool-Enabled AI Assistant",
    domainSlug: "genai-agents",
    stripe: "#2563EB",
    accent: "rgba(37, 99, 235, 0.17)",
    problem:
      "Standard chat interfaces rely solely on static parametric memory, failing on live facts, deterministic calculations, arbitrary code verification, or user-supplied documents.",
    solution:
      "A full-stack assistant orchestrating Groq LLM tool-calling over live web search, restricted AST math/Python evaluation, SSRF-checked webpage reading, Open-Meteo weather, and 5 MB multi-format document extraction.",
    architectureSummary:
      "React + Vite chat client sends multi-turn history and client timezone to a Flask API that runs up to 5 tool-calling iterations via Groq SDK, returning answers alongside explicit tool attribution and sources.",
    contribution:
      "Engineered the end-to-end React 18 / Tailwind CSS UI, multi-conversation local persistence, Flask `/api/chat` and `/api/upload` endpoints, restricted AST evaluators, and SSRF URL checks.",
    outcomes: [
      "Live deployment active on Render (askio-ai.onrender.com).",
      "Supports 7 practical tools inside a bounded 5-step execution loop.",
      "Document context extraction across PDF, TXT, MD, CSV, and JSON up to 5 MB.",
    ],
    nodes: [
      {
        id: "client",
        layer: "01 · Client UI",
        title: "React + Vite Interface",
        detail: "Multi-conversation history in LocalStorage, KaTeX math rendering, drag-and-drop uploads, and tool/source badges.",
        tags: ["React 18", "Tailwind 4", "KaTeX"],
      },
      {
        id: "api",
        layer: "02 · Orchestrator",
        title: "Flask Tool-Calling Loop",
        detail: "Manages conversation window limits and runs up to 5 iterative Groq function calls before response synthesis.",
        tags: ["Flask 3", "Groq API", "Gunicorn"],
      },
      {
        id: "tools",
        layer: "03 · Tooling",
        title: "Search, AST Code & Docs",
        detail: "Tavily/DuckDuckGo/Wikipedia search, restricted AST Python sandbox, SSRF-safe HTTPX reader, Open-Meteo, and pypdf.",
        tags: ["AST Sandbox", "DuckDuckGo", "pypdf"],
      },
      {
        id: "output",
        layer: "04 · Response",
        title: "Attributed Output",
        detail: "Delivers grounded answers with explicit tool-used pills, clickable source links, and Markdown export.",
        tags: ["Source Citations", "Markdown Export"],
      },
    ],
  },
  "agentic-student-support-agent": {
    category: "Stateful Agentic AI",
    domainSlug: "genai-agents",
    stripe: "#7C3AED",
    accent: "rgba(124, 58, 237, 0.17)",
    problem:
      "Institutional student support involves sensitive financial records, multi-step policy rules, and support tickets that naive stateless chatbots cannot safely isolate or trace.",
    solution:
      "A LangGraph `StateGraph` agent with dynamic routing across six custom university tools, ChromaDB handbook RAG, SQLite long-term memory, privacy scrubbing, and human-in-the-loop fee approvals.",
    architectureSummary:
      "Authenticated Streamlit requests pass through bcrypt and tenant isolation into a cyclic LangGraph state graph backed by ChromaDB vector policy retrieval, SQLite traces, and credential redaction.",
    contribution:
      "Designed and tested both Assignment 1 and Assignment 2 releases: cyclic `StateGraph`, 6 domain tools, regex PII/credential scrubber, HITL fee extension gate, and 147 automated pytest checks.",
    outcomes: [
      "Repository benchmark: 18/18 (Assignment 1) and 24/24 (Assignment 2) test cases passing.",
      "Automated test reports document 101/101 (A1) and 46/46 (A2) passing tests.",
      "Zero secret persistence via regex memory sanitization & tenant isolation.",
    ],
    nodes: [
      {
        id: "auth",
        layer: "01 · Security Gate",
        title: "Identity & Privacy Guard",
        detail: "bcrypt authentication, deterministic student tenant isolation, and regex scrubbing of passwords/OTPs before memory writes.",
        tags: ["bcrypt", "Tenant Isolation", "PII Filter"],
      },
      {
        id: "graph",
        layer: "02 · Cyclic Graph",
        title: "LangGraph StateGraph",
        detail: "Routes multi-turn student queries dynamically across policy RAG, student profile, fees, scholarships, and ticketing.",
        tags: ["LangGraph", "Groq LLM"],
      },
      {
        id: "memory",
        layer: "03 · RAG & Memory",
        title: "ChromaDB + SQLite Store",
        detail: "Retrieves policy handbook chunks from ChromaDB while persisting redacted preferences and fee HITL approvals in SQLite.",
        tags: ["ChromaDB", "SQLite"],
      },
      {
        id: "trace",
        layer: "04 · Observability",
        title: "Execution Trace & UI",
        detail: "Writes immutable audit logs and structured JSON traces surfaced cleanly through a Streamlit multi-page workspace.",
        tags: ["Streamlit", "JSON Traces"],
      },
    ],
  },
  "auramed-ai": {
    category: "Clinical Vision Prototype",
    domainSlug: "computer-vision",
    stripe: "#3B82F6",
    accent: "rgba(59, 130, 246, 0.17)",
    problem:
      "Manual wound assessment relies on subjective visual checks, making consistent wound area tracking and healing evaluation difficult across visits.",
    solution:
      "An educational mobile + FastAPI vision prototype performing wound segmentation, physical cm2 calibration, stage classification, and Grad-CAM visual attribution.",
    architectureSummary:
      "React Native (Expo) captures images to a FastAPI backend where OpenCV preprocesses contrast (`CLAHE`), K-Means clusters wound masks in LAB space, and ConvNeXt-Tiny classifies healing stages with Grad-CAM.",
    contribution:
      "Built the end-to-end prototype pipeline: OpenCV + LAB K-Means segmentation, ConvNeXt-Tiny PyTorch classifier with Grad-CAM overlays, FastAPI inference endpoints, and Expo mobile UI.",
    outcomes: [
      "Segments wound boundaries into real-world calibrated area (cm2) & perimeter estimates.",
      "Produces Grad-CAM heatmaps alongside Early/Healing/Infected/Healed predictions.",
      "Technical prototype built for clinical research learning — not a certified diagnostic device.",
    ],
    nodes: [
      {
        id: "capture",
        layer: "01 · Mobile Client",
        title: "React Native / Expo UI",
        detail: "Captures wound photography from smartphone devices and displays area metrics, healing stage, and Grad-CAM visuals.",
        tags: ["React Native", "Expo"],
      },
      {
        id: "segment",
        layer: "02 · Vision Engine",
        title: "CLAHE + LAB K-Means",
        detail: "Normalizes lighting and segments wound boundaries using K=4 LAB color-space clustering and morphological refinement.",
        tags: ["OpenCV", "NumPy"],
      },
      {
        id: "classify",
        layer: "03 · Deep Learning",
        title: "ConvNeXt-Tiny + Grad-CAM",
        detail: "Runs PyTorch transfer-learning classification across 4 healing stages and generates explainable heatmaps.",
        tags: ["PyTorch", "Grad-CAM"],
      },
      {
        id: "serve",
        layer: "04 · Inference API",
        title: "FastAPI JSON Response",
        detail: "Serves calibrated area (cm2), perimeter, prediction confidence, and base64 visual overlays in one structured payload.",
        tags: ["FastAPI", "REST"],
      },
    ],
  },
  "ai-grant-writer-assistant": {
    category: "Generative AI Workflow",
    domainSlug: "genai-agents",
    stripe: "#8B5CF6",
    accent: "rgba(139, 92, 246, 0.17)",
    problem:
      "Finding active grant opportunities and assembling compliant, structured proposal drafts from scattered portals takes organizations days of manual effort.",
    solution:
      "A Flask Generative AI workflow that runs live DuckDuckGo grant searches, builds an evidence table, drafts mission-tailored proposals via Groq/Gemini, and runs an audit checklist.",
    architectureSummary:
      "Flask orchestrates `ddgs` funding discovery into deterministic proposal sections generated via Groq (`openai/gpt-oss-120b`), with optional Google Gemini integration and browser PDF print export.",
    contribution:
      "Engineered the Flask backend, search evidence extractor, Groq/Gemini model integration, verification checklist generator, and print-ready proposal UI hosted on Vercel.",
    outcomes: [
      "Deployed live on Vercel (`grant-writer-assistant.vercel.app`).",
      "Produces evidence-linked tables explicitly marking search leads for user verification.",
      "Includes one-pass automated quality checklist review and revision support.",
    ],
    nodes: [
      {
        id: "brief",
        layer: "01 · Intake",
        title: "Organization Mission Brief",
        detail: "Captures organization type, funding focus, and project summary in a structured Flask web interface.",
        tags: ["Flask", "HTML/CSS"],
      },
      {
        id: "search",
        layer: "02 · Discovery",
        title: "DuckDuckGo Search Extraction",
        detail: "Collects live grant portal leads and preserves raw URLs in an evidence-first source table.",
        tags: ["ddgs Search", "Source Attribution"],
      },
      {
        id: "draft",
        layer: "03 · Generation",
        title: "Groq & Gemini Synthesis",
        detail: "Generates deterministic proposal sections and runs an optional internal quality checklist review pass.",
        tags: ["Groq API", "Gemini API"],
      },
      {
        id: "export",
        layer: "04 · Deliverable",
        title: "Checklist & Print Export",
        detail: "Presents eligibility/deadline verification prompts alongside browser-based PDF save support.",
        tags: ["Vercel", "Print PDF"],
      },
    ],
  },
  "board-meeting-decisions-tracker": {
    category: "Document RAG System",
    domainSlug: "genai-agents",
    stripe: "#0EA5E9",
    accent: "rgba(14, 165, 233, 0.17)",
    problem:
      "Long board meeting minutes bury approved decisions, departmental risks, pending proposals, and owner deadlines inside pages of unstructured text.",
    solution:
      "A dual-mode Gemini + ChromaDB RAG Streamlit application indexing meeting transcripts for decision extraction, owner tracking, and ReportLab PDF export.",
    architectureSummary:
      "Uploaded `.txt` minutes feed directly as primary context alongside secondary historical retrieval from ChromaDB + Sentence Transformers, synthesized by Google Gemini into structured PDF reports.",
    contribution:
      "Built the Streamlit UI, Sentence Transformers + ChromaDB indexing with filename upsert handling, Gemini synthesis prompts, and ReportLab PDF exporter.",
    outcomes: [
      "Live interactive Streamlit Cloud app (`board-meeting-decisions-tracker.streamlit.app`).",
      "Separates approved decisions, action owners, deadlines, and departmental challenges.",
      "Prevents duplicate records by updating existing filename entries in ChromaDB.",
    ],
    nodes: [
      {
        id: "ingest",
        layer: "01 · Ingestion",
        title: "Minutes Upload & Upsert",
        detail: "Processes `.txt` board transcripts while cleanly refreshing repeat uploads for the same meeting file.",
        tags: ["Streamlit", "Document Parser"],
      },
      {
        id: "vector",
        layer: "02 · Retrieval",
        title: "ChromaDB + Embeddings",
        detail: "Embeds historical board context using Sentence Transformers for secondary cross-meeting retrieval.",
        tags: ["ChromaDB", "Embeddings"],
      },
      {
        id: "reason",
        layer: "03 · Extraction",
        title: "Google Gemini Intelligence",
        detail: "Answers natural-language queries while prioritizing the active minutes for decisions, owners, and pending items.",
        tags: ["Google Gemini", "RAG"],
      },
      {
        id: "report",
        layer: "04 · Export",
        title: "Structured Decision PDF",
        detail: "Formats synthesized meeting governance insights into downloadable PDF briefings via ReportLab.",
        tags: ["ReportLab", "PDF"],
      },
    ],
  },
  "ai-fitness-planner": {
    category: "Rule-Guided GenAI App",
    domainSlug: "genai-agents",
    stripe: "#10B981",
    accent: "rgba(16, 185, 129, 0.16)",
    problem:
      "Generic workout templates ignore biometrics, dietary constraints, and safety thresholds, forcing users to piece together training and meal routines manually.",
    solution:
      "A Flask + JavaScript web app combining deterministic BMI safety logic with Groq LLM generation to output 7-day workout, diet, and habit coaching schedules.",
    architectureSummary:
      "User anthropometrics pass deterministic BMI validation inside Flask before prompting Groq to assemble a cohesive 7-day workout, Vegetarian/Non-Veg/Vegan meal plan, and jsPDF/xhtml2pdf download.",
    contribution:
      "Built the responsive frontend, Flask backend API, BMI guardrail logic, Groq prompt structuring, and dual client/server PDF report export.",
    outcomes: [
      "Live web deployment active on Vercel (`ai-fitness-planner-app.vercel.app`).",
      "Generates customized 7-day workout, nutrition, and daily mindset blocks.",
      "Exports clean offline PDF guides via jsPDF and xhtml2pdf.",
    ],
    nodes: [
      {
        id: "metrics",
        layer: "01 · Guardrails",
        title: "BMI & Preference Check",
        detail: "Validates age, height, weight, goal, activity level, and Veg/Vegan preferences deterministically.",
        tags: ["Python", "Rule Logic"],
      },
      {
        id: "llm",
        layer: "02 · Planning",
        title: "Groq LLM Generator",
        detail: "Synthesizes a balanced 7-day exercise routine, macro-aligned diet plan, and daily mindset coaching.",
        tags: ["Flask", "Groq API"],
      },
      {
        id: "ui",
        layer: "03 · Display",
        title: "Interactive Split View",
        detail: "Renders structured weekly schedules cleanly in JavaScript with expandable daily sections.",
        tags: ["HTML/CSS", "JavaScript"],
      },
      {
        id: "pdf",
        layer: "04 · Portable",
        title: "jsPDF / xhtml2pdf Export",
        detail: "Packages generated workout and diet plans into printable offline PDF reports.",
        tags: ["jsPDF", "Vercel"],
      },
    ],
  },
  grambazaar: {
    category: "Commerce & AI Platform",
    domainSlug: "fullstack",
    stripe: "#F59E0B",
    accent: "rgba(245, 158, 11, 0.16)",
    problem:
      "Self Help Groups lack accessible digital infrastructure for managing online catalogs, orders, business training, and rural product branding.",
    solution:
      "A multi-role Django & DRF marketplace empowering Buyers, SHG Sellers, and Admins alongside AI branding (`BrandSetu`), digital guidance (`DigiSarathi`), and demand analytics.",
    architectureSummary:
      "Django 5 + DRF powers role-isolated commerce APIs, AllAuth accounts, wallet/order ledgers, Bootstrap storefronts, and ML/NLP marketing & demand forecasting helpers.",
    contribution:
      "Architected the Django & DRF backend data models, SHG/Buyer/Admin order workflows, storefront templates, and AI-assisted business modules.",
    outcomes: [
      "Supports end-to-end SHG onboarding, inventory tracking, checkout, and reviews.",
      "Integrates BrandSetu AI, DigiSarathi AI guidance, and DigiCourses learning content.",
    ],
    nodes: [
      {
        id: "roles",
        layer: "01 · Multi-Role Portal",
        title: "Buyer, SHG & Admin Flows",
        detail: "Role-scoped dashboards for storefront checkout, seller inventory, and admin approval workflows.",
        tags: ["Django AllAuth", "Bootstrap 5"],
      },
      {
        id: "commerce",
        layer: "02 · Core Engine",
        title: "Django 5 + DRF Commerce",
        detail: "Handles category filtering, cart/order tracking, SHG profiles, and wallet balance ledgers.",
        tags: ["Django", "DRF"],
      },
      {
        id: "ai",
        layer: "03 · AI Assistants",
        title: "BrandSetu & DigiSarathi AI",
        detail: "Assists SHG sellers with product branding copy, recommendations, and demand insights.",
        tags: ["ML / NLP", "Recommendations"],
      },
      {
        id: "db",
        layer: "04 · Storage",
        title: "Relational Ledger",
        detail: "Persists structured catalog, transaction, review, and DigiCourses learning data.",
        tags: ["SQLite", "PostgreSQL"],
      },
    ],
  },
  "road-surface-damage-detection": {
    category: "Classical CV & ML",
    domainSlug: "computer-vision",
    stripe: "#6366F1",
    accent: "rgba(99, 102, 241, 0.17)",
    problem:
      "Manual pavement inspection across road networks scales poorly and lacks consistent quantitative severity triage for maintenance teams.",
    solution:
      "An OpenCV + Scikit-learn pipeline extracting crack contours and Local Binary Pattern textures to classify pavement risk levels inside an interactive Streamlit dashboard.",
    architectureSummary:
      "Batch ZIP images undergo OpenCV crack segmentation and LBP texture extraction, feeding a Random Forest classifier (`Low/Medium/High`) visualized in Streamlit with CSV export.",
    contribution:
      "Implemented the OpenCV preprocessing pipeline, LBP texture extractor, Scikit-learn Random Forest classifier, analytics plots, and Streamlit CSV dashboard.",
    outcomes: [
      "Automates batch inspection from `.zip` road-image uploads to CSV triage reports.",
      "Visualizes damaged bounding regions, severity scores, and distribution charts.",
    ],
    nodes: [
      {
        id: "input",
        layer: "01 · Batch Input",
        title: "ZIP Pavement Image Loader",
        detail: "Ingests field inspection image archives inside the Streamlit sidebar for batch evaluation.",
        tags: ["Streamlit", "potholes.zip"],
      },
      {
        id: "cv",
        layer: "02 · Features",
        title: "OpenCV + LBP Texture",
        detail: "Segments crack regions and computes area, shape geometry, and Local Binary Pattern texture histograms.",
        tags: ["OpenCV", "Scikit-image"],
      },
      {
        id: "ml",
        layer: "03 · Classification",
        title: "Random Forest Severity",
        detail: "Combines geometric & texture features to predict Low, Medium, or High road damage risk.",
        tags: ["Scikit-learn", "NumPy/Pandas"],
      },
      {
        id: "analytics",
        layer: "04 · Reporting",
        title: "Overlay & CSV Export",
        detail: "Outputs bounding-box overlays, Matplotlib/Seaborn charts, and downloadable maintenance CSVs.",
        tags: ["Seaborn", "CSV Report"],
      },
    ],
  },
};

export function parseProjectMarkdown(fullDescription = "", fallbackShort = ""): ParsedProjectMarkdown {
  const lines = fullDescription.split("\n").map((l) => l.trim());
  let section: "overview" | "features" | "technical" | "extra" = "overview";
  const overview: string[] = [];
  const features: string[] = [];
  const technical: string[] = [];
  const extraNotes: string[] = [];

  for (const line of lines) {
    if (/^###\s*overview/i.test(line)) {
      section = "overview";
      continue;
    }
    if (/^###\s*(key features|topics covered)/i.test(line)) {
      section = "features";
      continue;
    }
    if (/^###\s*technical implementation/i.test(line)) {
      section = "technical";
      continue;
    }
    if (/^###/.test(line)) {
      section = "extra";
      continue;
    }
    if (!line) continue;

    if (section === "overview") {
      overview.push(line);
    } else if (section === "features") {
      if (line.startsWith("-")) features.push(line.replace(/^-\s*/, "").replace(/\.$/, ""));
      else extraNotes.push(line);
    } else if (section === "technical") {
      if (line.startsWith("-")) technical.push(line.replace(/^-\s*/, "").replace(/\.$/, ""));
      else extraNotes.push(line);
    } else {
      extraNotes.push(line.replace(/^-\s*/, ""));
    }
  }

  if (overview.length === 0 && fallbackShort) {
    overview.push(fallbackShort);
  }

  return { overview, features, technical, extraNotes };
}

export function isRealProjectImageUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.includes("placehold.co") || trimmed.includes("via.placeholder.com")) return false;
  return true;
}

const CANONICAL_PROJECT_URLS: Record<string, { live_demo_url?: string }> = {
  "board-meeting-decisions-tracker": {
    live_demo_url: "https://board-meeting-decisions-tracker.streamlit.app/",
  },
  "ai-fitness-planner": {
    live_demo_url: "https://ai-fitness-planner-app.vercel.app/",
  },
};

/**
 * Aligns verified public live-demo URLs at display resolution without altering CMS DB records.
 */
const DOMAIN_PALETTE: Record<
  "genai-agents" | "computer-vision" | "ml-data" | "fullstack",
  { stripe: string; accent: string; cat: string }
> = {
  "genai-agents": { stripe: "#2563EB", accent: "rgba(37, 99, 235, 0.16)", cat: "Generative & Agentic AI" },
  "computer-vision": { stripe: "#6366F1", accent: "rgba(99, 102, 241, 0.16)", cat: "Computer Vision & ML" },
  "ml-data": { stripe: "#0EA5E9", accent: "rgba(14, 165, 233, 0.16)", cat: "Data Science & Analytics" },
  fullstack: { stripe: "#10B981", accent: "rgba(16, 185, 129, 0.15)", cat: "Full-Stack Software" },
};

function hexToAccentRgba(hex?: string, fallbackAccent = "rgba(37, 99, 235, 0.16)"): string {
  if (!hex || !/^#[0-9a-fA-F]{6}$/.test(hex.trim())) return fallbackAccent;
  const h = hex.trim().slice(1);
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, 0.17)`;
}

export function applyCanonicalProjectUrls(project: Project): Project {
  const override = CANONICAL_PROJECT_URLS[project.slug];
  if (!override) return project;
  const currentUrl = (project.live_demo_url || "").trim();
  const isKnownStaleUrl =
    !currentUrl ||
    currentUrl.includes("onrender.com") && project.slug === "board-meeting-decisions-tracker" ||
    currentUrl === "https://ai-fitness-planner.vercel.app/";
  if (!isKnownStaleUrl) return project;
  return {
    ...project,
    ...(override.live_demo_url !== undefined ? { live_demo_url: override.live_demo_url } : {}),
  };
}

/**
 * Merges CMS projects with missing fallback entries by unique slug while preserving CMS content.
 */
export function mergeProjectsWithFallback(
  cmsProjects: Project[],
  fallbackProjects: Project[]
): Project[] {
  const seenSlugs = new Set<string>();
  const normalizedCms: Project[] = [];

  for (const project of cmsProjects) {
    if (!project.slug || seenSlugs.has(project.slug)) continue;
    seenSlugs.add(project.slug);
    normalizedCms.push(applyCanonicalProjectUrls(project));
  }

  const missingFallback = fallbackProjects
    .filter((project) => project.slug && !seenSlugs.has(project.slug))
    .map(applyCanonicalProjectUrls);

  return [...missingFallback, ...normalizedCms];
}

export function classifyProjectDomain(project: Project): "genai-agents" | "computer-vision" | "ml-data" | "fullstack" {
  const cmsDomain = project.case_study_data?.domain_slug;
  if (
    cmsDomain === "genai-agents" ||
    cmsDomain === "computer-vision" ||
    cmsDomain === "ml-data" ||
    cmsDomain === "fullstack"
  ) {
    return cmsDomain;
  }
  const mapped = VERIFIED_CASE_SPECS[project.slug]?.domainSlug;
  if (mapped) return mapped;
  const hay = `${project.title} ${project.short_description} ${(project.technologies || []).map((t) => t.name).join(" ")}`.toLowerCase();
  if (/(langgraph|langchain|rag|gemini|groq|llm|generative|agentic|chatbot|assistant)/.test(hay)) return "genai-agents";
  if (/(opencv|pytorch|vision|yolo|convnext|image|segmentation)/.test(hay)) return "computer-vision";
  if (/(scikit-learn|pandas|numpy|sql|random forest|exploratory|eda|matplotlib)/.test(hay)) return "ml-data";
  return "fullstack";
}

export function getProjectCaseSpec(project: Project): ProjectCaseSpec {
  const parsed = parseProjectMarkdown(project.full_description || "", project.short_description);
  const existing = VERIFIED_CASE_SPECS[project.slug];
  const domain = classifyProjectDomain(project);
  const palette = DOMAIN_PALETTE[domain];
  const tags = (project.technologies || []).map((t) => t.name);

  const base: ProjectCaseSpec = existing || {
    category: palette.cat,
    domainSlug: domain,
    stripe: palette.stripe,
    accent: palette.accent,
    problem: project.short_description,
    solution: parsed.overview[0] || project.short_description,
    architectureSummary:
      parsed.technical.length > 0
        ? `Built with ${parsed.technical.slice(0, 4).join(", ")}.`
        : project.short_description,
    contribution:
      parsed.technical.length > 0
        ? `Implemented core workflows using ${parsed.technical.slice(0, 4).join(", ")}.`
        : project.short_description,
    outcomes: parsed.features.slice(0, 3),
    nodes: [
      {
        id: "input",
        layer: "01 · Input",
        title: "Interface & Ingestion",
        detail: parsed.features[0] || "Handles structured user queries and dataset input safely.",
        tags: tags.slice(0, 2),
      },
      {
        id: "core",
        layer: "02 · Core Logic",
        title: "Processing Pipeline",
        detail: parsed.technical[0] || parsed.features[1] || "Executes core domain analysis and transformation steps.",
        tags: tags.slice(2, 4),
      },
      {
        id: "output",
        layer: "03 · Output",
        title: "Structured Deliverable",
        detail: parsed.features[2] || "Delivers clear, actionable results through web or report interfaces.",
        tags: tags.slice(4, 6),
      },
    ],
  };

  const cms = project.case_study_data;
  if (!cms || typeof cms !== "object") return base;

  const resolvedStripe =
    typeof cms.stripe === "string" && cms.stripe.trim() ? cms.stripe.trim() : base.stripe;

  return {
    category: typeof cms.category === "string" && cms.category.trim() ? cms.category.trim() : base.category,
    domainSlug: domain,
    stripe: resolvedStripe,
    accent: hexToAccentRgba(resolvedStripe, base.accent),
    problem: typeof cms.problem === "string" && cms.problem.trim() ? cms.problem.trim() : base.problem,
    solution: typeof cms.solution === "string" && cms.solution.trim() ? cms.solution.trim() : base.solution,
    architectureSummary:
      typeof cms.architecture_summary === "string" && cms.architecture_summary.trim()
        ? cms.architecture_summary.trim()
        : base.architectureSummary,
    contribution:
      typeof cms.contribution === "string" && cms.contribution.trim()
        ? cms.contribution.trim()
        : base.contribution,
    outcomes:
      Array.isArray(cms.outcomes) && cms.outcomes.filter((o) => typeof o === "string" && o.trim()).length > 0
        ? cms.outcomes.map((o) => o.trim()).filter(Boolean)
        : base.outcomes,
    nodes:
      Array.isArray(cms.nodes) && cms.nodes.filter((n) => n && n.title?.trim()).length > 0
        ? cms.nodes.map((n, idx) => ({
            id: n.id || `stage-${idx + 1}`,
            layer: n.layer || `0${idx + 1} · Stage`,
            title: n.title,
            detail: n.detail || "",
            tags: Array.isArray(n.tags) ? n.tags.filter(Boolean) : [],
          }))
        : base.nodes,
  };
}
