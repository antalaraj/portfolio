import {
  Profile,
  Project,
  SkillCategory,
  Experience,
  Education,
  NavigationItem,
  FooterSetting,
} from "@/types";

/**
 * Verified fallback portfolio dataset aligned with public GitHub repositories
 * and Django CMS models. Used when the backend API is unreachable during offline
 * preview/build without overwriting production CMS records.
 */

export const FALLBACK_PROFILE: Profile = {
  id: "00000000-0000-0000-0000-000000000001",
  full_name: "Raj Antala",
  headline: "AI Engineer | Generative AI | Agentic AI | Machine Learning | Data Science",
  bio: "Building practical AI applications across agentic workflows, tool-calling assistants, RAG pipelines, computer vision, and full-stack software.",
  email: "antalaraj214@gmail.com",
  phone: "",
  location: "Gujarat, India",
  github_url: "https://github.com/antalaraj",
  linkedin_url: "https://www.linkedin.com/in/antalaraj/",
  twitter_url: "",
  availability_status: "Open to AI Engineering and Data Science Opportunities",
  avatar_url: "/antala_raj_avatar.jpg",
  resume_file_url: "/antala_raj_resume.pdf",
  experience_badge_title: "",
  experience_badge_subtitle: "",
  show_experience_badge: false,
};

export const FALLBACK_PROJECTS: Project[] = [
  {
    id: "1",
    title: "Askio – Tool-Enabled AI Chat Assistant",
    slug: "askio",
    short_description:
      "A full-stack conversational AI assistant combining Groq LLM tool-calling with web search, sandboxed Python & AST math execution, webpage extraction, weather lookup, and document context.",
    full_description:
      "### Overview\nAskio is a full-stack tool-enabled AI assistant designed to move beyond static model recall by orchestrating live information retrieval and computational utilities inside a multi-step tool-calling loop.\n\n### Key Features\n- Multi-step LLM function/tool calling loop (up to five iterations) via Groq API.\n- Live web search across Tavily, DuckDuckGo, Google News RSS, and Wikipedia fallbacks.\n- Restricted Python AST calculator and time-limited Python execution subprocess.\n- Public webpage text extraction with URL validation to mitigate SSRF risks.\n- Document analysis supporting PDF, TXT, Markdown, CSV, and JSON uploads up to 5 MB.\n- Multi-conversation local persistence, source links, and tool-usage attribution.\n\n### Technical Implementation\n- React 18, Vite 6, Tailwind CSS 4, Markdown + KaTeX math rendering.\n- Python Flask 3 backend API with Gunicorn.\n- Groq Python SDK with configurable model routing.\n- HTTPX, BeautifulSoup, pypdf, and Open-Meteo integration.",
    thumbnail_url: "",
    github_url: "https://github.com/antalaraj/askio",
    live_demo_url: "https://askio-ai.onrender.com/",
    is_featured: true,
    display_order: 1,
    status: "published",
    technologies: [
      { id: "t1", name: "Python", category: "Programming" },
      { id: "t8", name: "Flask", category: "Backend" },
      { id: "t9", name: "Groq", category: "Generative AI" },
      { id: "t23", name: "React", category: "Frontend" },
      { id: "t11", name: "Generative AI", category: "AI/ML" },
      { id: "t24", name: "Agentic AI", category: "AI/ML" },
    ],
  },
  {
    id: "2",
    title: "Intelligent Agentic Student Support System",
    slug: "agentic-student-support-agent",
    short_description:
      "A stateful LangGraph student support agent with cyclic tool routing across six domain tools, ChromaDB policy RAG, SQLite long-term memory with privacy redaction, and security audit logging.",
    full_description:
      "### Overview\nEngineered as an enterprise-grade agentic workflow system for handling university academic regulation queries, fee checks, scholarship workflows, and technical support tickets.\n\n### Key Features\n- LangGraph StateGraph cyclic orchestration across six custom student-support tools.\n- Policy Retrieval-Augmented Generation grounded in ChromaDB vector search.\n- Persistent SQLite long-term memory with heuristic credential and PII redaction.\n- Tenant identity isolation and human-in-the-loop approval for fee extension actions.\n- Immutable security audit trace logging and automated benchmark evaluation.\n\n### Technical Implementation\n- Python 3.11+, LangGraph, and Groq LLM cloud inference.\n- ChromaDB vector store and SQLite relational + memory tables.\n- bcrypt authentication and regex credential sanitization.\n- Streamlit multi-page interactive interface and pytest test suite.",
    thumbnail_url: "",
    github_url: "https://github.com/antalaraj/agentic-student-support-agent",
    live_demo_url: "",
    is_featured: true,
    display_order: 2,
    status: "published",
    technologies: [
      { id: "t1", name: "Python", category: "Programming" },
      { id: "t25", name: "LangGraph", category: "Generative AI" },
      { id: "t9", name: "Groq", category: "Generative AI" },
      { id: "t14", name: "ChromaDB", category: "Vector Database" },
      { id: "t15", name: "RAG", category: "Generative AI" },
      { id: "t13", name: "Streamlit", category: "Deployment" },
    ],
  },
  {
    id: "3",
    title: "AuraMed-AI",
    slug: "auramed-ai",
    short_description:
      "An AI-assisted medical imaging prototype exploring wound segmentation, physical area/perimeter calibration, ConvNeXt-Tiny stage classification, and Grad-CAM interpretability.",
    full_description:
      "### Overview\nAuraMed-AI is an educational and technical medical-imaging prototype investigating automated wound image analysis, spatial measurement, and visual model explainability across mobile and FastAPI.\n\n### Key Features\n- CLAHE contrast enhancement, brightness normalization, and OpenCV preprocessing.\n- Unsupervised K-Means clustering in LAB color space with morphological mask refinement.\n- Pixel-to-centimeter calibration for estimating wound area (cm2) and perimeter.\n- ConvNeXt-Tiny transfer-learning stage classifier with Grad-CAM visual heatmaps.\n- React Native (Expo) mobile interface backed by a FastAPI inference service.\n\n### Technical Implementation\n- Python, OpenCV, NumPy, and PyTorch deep learning pipeline.\n- LAB color-space K-Means segmentation and Grad-CAM attribution.\n- FastAPI REST inference backend returning structured JSON & visual overlays.\n- React Native and Expo cross-platform mobile client.",
    thumbnail_url: "",
    github_url: "https://github.com/antalaraj/AuraMed-AI",
    live_demo_url: "",
    is_featured: true,
    display_order: 3,
    status: "published",
    technologies: [
      { id: "t1", name: "Python", category: "Programming" },
      { id: "t2", name: "OpenCV", category: "Computer Vision" },
      { id: "t3", name: "PyTorch", category: "Deep Learning" },
      { id: "t4", name: "FastAPI", category: "Backend" },
      { id: "t5", name: "React Native", category: "Frontend" },
      { id: "t6", name: "Expo", category: "Frontend" },
    ],
  },
  {
    id: "4",
    title: "AI Grant Writer Assistant",
    slug: "ai-grant-writer-assistant",
    short_description:
      "An AI-powered web application that researches live funding leads, audits proposal readiness, and generates structured grant proposal drafts using Groq and Gemini integrations.",
    full_description:
      "### Overview\nAI Grant Writer Assistant automates early-stage funding discovery and structured proposal drafting tailored to an organization's mission and type.\n\n### Key Features\n- Live grant opportunity research via DuckDuckGo search (`ddgs`).\n- Evidence-first opportunity table linking collected source leads transparently.\n- Structured proposal drafting using Groq API with optional Google Gemini integration.\n- Verification checklist highlighting deadlines, eligibility, and call status.\n- Automated internal quality checklist review pass and print-ready PDF export.\n\n### Technical Implementation\n- Python and Flask web backend.\n- Groq API primary generation and optional Google Gemini API integration.\n- DuckDuckGo search workflow and deterministic section formatting.\n- Hosted live on Vercel.",
    thumbnail_url: "",
    github_url: "https://github.com/antalaraj/AI-Grant-Writer-Assistant",
    live_demo_url: "https://grant-writer-assistant.vercel.app/",
    is_featured: true,
    display_order: 4,
    status: "published",
    technologies: [
      { id: "t1", name: "Python", category: "Programming" },
      { id: "t8", name: "Flask", category: "Backend" },
      { id: "t9", name: "Groq", category: "Generative AI" },
      { id: "t10", name: "Google Gemini", category: "Generative AI" },
      { id: "t11", name: "Generative AI", category: "AI/ML" },
      { id: "t12", name: "Vercel", category: "Deployment" },
    ],
  },
  {
    id: "5",
    title: "Board Meeting Decisions Tracker",
    slug: "board-meeting-decisions-tracker",
    short_description:
      "An AI meeting-intelligence application that extracts approved decisions, action owners, and pending proposals from board minutes using Google Gemini and ChromaDB RAG.",
    full_description:
      "### Overview\nBoard Meeting Decisions Tracker makes dense corporate and committee meeting minutes queryable so teams can extract decisions, rationale, and follow-up items quickly.\n\n### Key Features\n- Ingestion of structured `.txt` meeting minutes with repeat-upload updates.\n- Dual analysis modes: direct prompt inspection and ChromaDB-backed RAG.\n- Extraction of approved decisions, departmental challenges, pending proposals, and owners.\n- Grounded Q&A prioritizing the uploaded meeting text over secondary retrieved context.\n- ReportLab PDF export of synthesized answers and tracking summaries.\n\n### Technical Implementation\n- Python and interactive Streamlit interface.\n- Google Gemini API for reasoning and grounded synthesis.\n- ChromaDB vector retrieval with Sentence Transformers embeddings.\n- ReportLab PDF generation.",
    thumbnail_url: "",
    github_url: "https://github.com/antalaraj/Board-Meeting-Decisions-Tracker",
    live_demo_url: "https://board-meeting-decisions-tracker.streamlit.app/",
    is_featured: true,
    display_order: 5,
    status: "published",
    technologies: [
      { id: "t1", name: "Python", category: "Programming" },
      { id: "t13", name: "Streamlit", category: "Deployment" },
      { id: "t10", name: "Google Gemini", category: "Generative AI" },
      { id: "t14", name: "ChromaDB", category: "Vector Database" },
      { id: "t15", name: "RAG", category: "Generative AI" },
    ],
  },
  {
    id: "6",
    title: "AI Fitness Planner",
    slug: "ai-fitness-planner",
    short_description:
      "A full-stack Generative AI fitness planner generating 7-day personalized workout, nutrition, and habit schedules with rule-based BMI safety checks and PDF report export.",
    full_description:
      "### Overview\nAI Fitness Planner combines deterministic health safety calculations with Groq LLM generation to build tailored weekly workout, nutrition, and mindset guides.\n\n### Key Features\n- Automatic BMI calculation and goal-aligned safety checks prior to plan generation.\n- Customized 7-day workout splits, dietary preferences, and habit coaching.\n- Clean browser interface with client/server PDF report generation.\n\n### Technical Implementation\n- Python and Flask REST backend.\n- Groq API inference for structured weekly schedules.\n- HTML5, CSS3, JavaScript frontend with jsPDF and xhtml2pdf export.\n- Deployed on Vercel.",
    thumbnail_url: "",
    github_url: "https://github.com/antalaraj/AI-Fitness-App",
    live_demo_url: "https://ai-fitness-planner-app.vercel.app/",
    is_featured: true,
    display_order: 6,
    status: "published",
    technologies: [
      { id: "t1", name: "Python", category: "Programming" },
      { id: "t8", name: "Flask", category: "Backend" },
      { id: "t9", name: "Groq", category: "Generative AI" },
      { id: "t16", name: "JavaScript", category: "Programming" },
      { id: "t12", name: "Vercel", category: "Deployment" },
    ],
  },
  {
    id: "7",
    title: "GramBazaar",
    slug: "grambazaar",
    short_description:
      "A Django and DRF digital marketplace supporting Self Help Groups with product management, order workflows, demand forecasting, and AI-assisted branding & business guidance.",
    full_description:
      "### Overview\nGramBazaar equips Self Help Groups (SHGs) and rural entrepreneurs with online storefronts, inventory management, and integrated AI tools for branding and demand planning.\n\n### Key Features\n- Multi-role workflows for Buyers, SHG Sellers, and Marketplace Administrators.\n- Product catalog browsing, cart/order tracking, inventory, and wallet management.\n- BrandSetu AI & DigiSarathi AI modules for marketing copy and digital business guidance.\n- Demand forecasting and product recommendation analytics.\n\n### Technical Implementation\n- Django 5 and Django REST Framework backend.\n- Django AllAuth and PostgreSQL / SQLite persistence.\n- Bootstrap 5 responsive storefront and ML/NLP helper modules.",
    thumbnail_url: "",
    github_url: "https://github.com/antalaraj/Grambazaar",
    live_demo_url: "",
    is_featured: false,
    display_order: 7,
    status: "published",
    technologies: [
      { id: "t1", name: "Python", category: "Programming" },
      { id: "t17", name: "Django", category: "Backend" },
      { id: "t18", name: "Django REST Framework", category: "Backend" },
      { id: "t16", name: "JavaScript", category: "Programming" },
      { id: "t19", name: "Machine Learning", category: "AI/ML" },
    ],
  },
  {
    id: "8",
    title: "Road Surface Damage Detection",
    slug: "road-surface-damage-detection",
    short_description:
      "A computer vision and Random Forest analysis dashboard classifying pavement cracks and potholes using OpenCV segmentation, Local Binary Patterns, and Streamlit analytics.",
    full_description:
      "### Overview\nDesigned for automated road inspection workflows, Road Surface Damage Detection segments surface cracks and potholes and estimates road risk severity.\n\n### Key Features\n- Batch ZIP image ingestion with OpenCV crack segmentation and region overlays.\n- Texture feature extraction using Local Binary Patterns (LBP) and area/shape metrics.\n- Random Forest risk-level classification (Low / Medium / High).\n- Interactive Streamlit visual analytics dashboard with downloadable CSV reports.\n\n### Technical Implementation\n- Python, OpenCV, Scikit-image, NumPy, and Pandas.\n- Scikit-learn Random Forest classification.\n- Matplotlib, Seaborn, and Streamlit analytics dashboard.",
    thumbnail_url: "",
    github_url: "https://github.com/antalaraj/Road-Surface-Damage-Detection",
    live_demo_url: "",
    is_featured: false,
    display_order: 8,
    status: "published",
    technologies: [
      { id: "t1", name: "Python", category: "Programming" },
      { id: "t2", name: "OpenCV", category: "Computer Vision" },
      { id: "t20", name: "scikit-learn", category: "Machine Learning" },
      { id: "t21", name: "Pandas", category: "Data Science" },
      { id: "t22", name: "NumPy", category: "Data Science" },
      { id: "t13", name: "Streamlit", category: "Deployment" },
    ],
  },
];

export const FALLBACK_SKILLS: SkillCategory[] = [
  {
    id: "cat-1",
    name: "Programming & Web Languages",
    slug: "languages",
    display_order: 1,
    skills: [
      { id: "s1", name: "Python", proficiency: 1, icon_name: "Terminal", display_order: 1, is_visible: true },
      { id: "s2", name: "SQL", proficiency: 1, icon_name: "Database", display_order: 2, is_visible: true },
      { id: "s3", name: "JavaScript", proficiency: 1, icon_name: "Code2", display_order: 3, is_visible: true },
      { id: "s4", name: "TypeScript", proficiency: 1, icon_name: "FileCode", display_order: 4, is_visible: true },
    ],
  },
  {
    id: "cat-2",
    name: "Generative AI & Agentic Systems",
    slug: "generative-agentic-ai",
    display_order: 2,
    skills: [
      { id: "s5", name: "LangChain", proficiency: 1, icon_name: "Workflow", display_order: 1, is_visible: true },
      { id: "s6", name: "LangGraph", proficiency: 1, icon_name: "Share2", display_order: 2, is_visible: true },
      { id: "s7", name: "RAG Architectures", proficiency: 1, icon_name: "BookOpen", display_order: 3, is_visible: true },
      { id: "s8", name: "Google Gemini API", proficiency: 1, icon_name: "Sparkles", display_order: 4, is_visible: true },
      { id: "s9", name: "Groq API", proficiency: 1, icon_name: "Zap", display_order: 5, is_visible: true },
      { id: "s10", name: "Hugging Face", proficiency: 1, icon_name: "Brain", display_order: 6, is_visible: true },
    ],
  },
  {
    id: "cat-3",
    name: "AI, Machine Learning & Vision",
    slug: "data-science-ml",
    display_order: 3,
    skills: [
      { id: "s11", name: "PyTorch", proficiency: 1, icon_name: "Layers", display_order: 1, is_visible: true },
      { id: "s12", name: "OpenCV", proficiency: 1, icon_name: "Eye", display_order: 2, is_visible: true },
      { id: "s13", name: "Scikit-Learn", proficiency: 1, icon_name: "Cpu", display_order: 3, is_visible: true },
      { id: "s14", name: "Pandas", proficiency: 1, icon_name: "LineChart", display_order: 4, is_visible: true },
      { id: "s15", name: "NumPy", proficiency: 1, icon_name: "Binary", display_order: 5, is_visible: true },
      { id: "s16", name: "Data Analysis & EDA", proficiency: 1, icon_name: "LineChart", display_order: 6, is_visible: true },
    ],
  },
  {
    id: "cat-4",
    name: "Backend & Application Engineering",
    slug: "backend-development",
    display_order: 4,
    skills: [
      { id: "s17", name: "Next.js", proficiency: 1, icon_name: "Code2", display_order: 1, is_visible: true },
      { id: "s18", name: "React & React Native", proficiency: 1, icon_name: "Code2", display_order: 2, is_visible: true },
      { id: "s19", name: "Django & DRF", proficiency: 1, icon_name: "Server", display_order: 3, is_visible: true },
      { id: "s20", name: "FastAPI", proficiency: 1, icon_name: "Zap", display_order: 4, is_visible: true },
      { id: "s21", name: "Flask", proficiency: 1, icon_name: "Server", display_order: 5, is_visible: true },
      { id: "s22", name: "REST APIs", proficiency: 1, icon_name: "Network", display_order: 6, is_visible: true },
    ],
  },
  {
    id: "cat-5",
    name: "Databases & Cloud Infrastructure",
    slug: "databases-cloud-tools",
    display_order: 5,
    skills: [
      { id: "s23", name: "PostgreSQL / MySQL", proficiency: 1, icon_name: "Database", display_order: 1, is_visible: true },
      { id: "s24", name: "ChromaDB Vector Store", proficiency: 1, icon_name: "Database", display_order: 2, is_visible: true },
      { id: "s25", name: "DynamoDB / SQLite", proficiency: 1, icon_name: "HardDrive", display_order: 3, is_visible: true },
      { id: "s26", name: "AWS SES", proficiency: 1, icon_name: "Cloud", display_order: 4, is_visible: true },
      { id: "s27", name: "Git & GitHub", proficiency: 1, icon_name: "GitBranch", display_order: 5, is_visible: true },
      { id: "s28", name: "Vercel & Streamlit", proficiency: 1, icon_name: "Cloud", display_order: 6, is_visible: true },
    ],
  },
];

export const FALLBACK_EXPERIENCE: Experience[] = [
  {
    id: "exp-1",
    company: "OpenSpectrum AI Private Limited",
    job_title: "AI Engineer Intern",
    employment_type: "internship",
    location: "India",
    start_date: "2026-03-01",
    end_date: null,
    is_current: false,
    description:
      "Engineered AI assistant features, LLM API integrations, and intelligent enterprise workflows across Luma Assistant and ERP modules.",
    responsibilities: [
      "Contributed to the architecture and development of Luma Assistant conversational workflows.",
      "Integrated Google Gemini API for context-aware reasoning and structured assistant responses.",
      "Built AI-powered capabilities across Luma ERP / FarmERP business modules.",
      "Implemented AWS SES email delivery workflows for reliable application notifications.",
      "Developed AI-enabled capabilities supporting connected Smart Glasses workflows.",
      "Improved response formatting, business context retrieval, and multi-module interaction reliability.",
    ],
    display_order: 1,
    status: "published",
  },
];

export const FALLBACK_EDUCATION: Education[] = [
  {
    id: "edu-1",
    institution: "Adani Institute of Digital Technology Management (AIDTM)",
    degree: "Post Graduate Diploma in Management (PGDM)",
    field_of_study: "Artificial Intelligence & Data Science",
    start_date: "2025-08-01",
    end_date: null,
    grade: "",
    description:
      "Pursuing postgraduate studies in Artificial Intelligence and Data Science focused on LLM orchestration, agentic systems, computer vision, and statistical modeling.",
    display_order: 1,
    status: "published",
  },
  {
    id: "edu-2",
    institution: "LJ University",
    degree: "Bachelor of Computer Applications (BCA)",
    field_of_study: "Computer Applications",
    start_date: "2022-08-01",
    end_date: "2025-05-31",
    grade: "",
    description:
      "Completed Bachelor of Computer Applications (BCA) at LJ University, Ahmedabad, building core foundations in algorithms, databases, and full-stack software engineering.",
    display_order: 2,
    status: "published",
  },
];

export const FALLBACK_NAV: NavigationItem[] = [
  { id: "1", label: "About", destination: "/#about", is_external: false, menu_location: "header", display_order: 1, is_active: true },
  { id: "2", label: "Skills", destination: "/#skills", is_external: false, menu_location: "header", display_order: 2, is_active: true },
  { id: "3", label: "Projects", destination: "/#projects", is_external: false, menu_location: "header", display_order: 3, is_active: true },
  { id: "4", label: "Experience", destination: "/#experience", is_external: false, menu_location: "header", display_order: 4, is_active: true },
  { id: "5", label: "Education", destination: "/#education", is_external: false, menu_location: "header", display_order: 5, is_active: true },
  { id: "6", label: "Contact", destination: "/#contact", is_external: false, menu_location: "header", display_order: 6, is_active: true },
];

export const FALLBACK_FOOTER: FooterSetting = {
  id: "00000000-0000-0000-0000-000000000002",
  description:
    "AI Engineer & PGDM student in AI & Data Science building practical Generative AI, Agentic AI, Computer Vision, and full-stack software systems.",
  copyright_text: `© ${new Date().getFullYear()} Raj Antala. All rights reserved.`,
  is_visible: true,
  social_links: [
    { platform: "GitHub", url: "https://github.com/antalaraj", icon: "Github" },
    { platform: "LinkedIn", url: "https://www.linkedin.com/in/antalaraj/", icon: "Linkedin" },
    { platform: "Email", url: "mailto:antalaraj214@gmail.com", icon: "Mail" },
  ],
};
