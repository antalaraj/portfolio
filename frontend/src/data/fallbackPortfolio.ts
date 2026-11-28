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
 * Verified fallback portfolio dataset matching backend/apps/core/management/commands/seed_portfolio_data.py.
 * Used ONLY when the Django backend API is unreachable (e.g., offline preview/build),
 * ensuring zero invented statistics, projects, or credentials.
 */

export const FALLBACK_PROFILE: Profile = {
  id: "00000000-0000-0000-0000-000000000001",
  full_name: "Raj Antala",
  headline: "AI Engineer | Generative AI | Machine Learning | Data Science",
  bio: "AI Engineer focused on Generative AI, Agentic AI, Machine Learning and intelligent application development.",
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
    title: "AuraMed-AI",
    slug: "auramed-ai",
    short_description:
      "An AI-assisted medical imaging application exploring wound image analysis, segmentation, measurement, classification, and visual interpretation.",
    full_description:
      "### Overview\nAuraMed-AI is an AI-assisted medical imaging project focused on wound image analysis and tracking.\n\n### Key Features\n- Wound image processing and segmentation.\n- Wound area and perimeter measurement.\n- Image-based classification experiments.\n- Healing progress tracking concepts.\n- Grad-CAM visualization for model interpretation.\n- Mobile application interface.\n\n### Technical Implementation\n- Python and OpenCV for image processing.\n- LAB color-space K-Means segmentation.\n- PyTorch and deep learning.\n- ConvNeXt-Tiny transfer learning.\n- FastAPI backend.\n- React Native and Expo.",
    thumbnail_url: "",
    github_url: "https://github.com/antalaraj/AuraMed-AI",
    live_demo_url: "",
    is_featured: true,
    display_order: 1,
    status: "published",
    technologies: [
      { id: "t1", name: "Python", category: "Programming" },
      { id: "t2", name: "OpenCV", category: "Computer Vision" },
      { id: "t3", name: "PyTorch", category: "Deep Learning" },
      { id: "t4", name: "FastAPI", category: "Backend" },
      { id: "t5", name: "React Native", category: "Frontend" },
      { id: "t6", name: "Expo", category: "Frontend" },
      { id: "t7", name: "Computer Vision", category: "AI/ML" },
    ],
  },
  {
    id: "2",
    title: "AI Grant Writer Assistant",
    slug: "ai-grant-writer-assistant",
    short_description:
      "An AI-powered application designed to assist with grant opportunity research, information extraction, and structured grant proposal generation.",
    full_description:
      "### Overview\nAI Grant Writer Assistant is a Generative AI application that helps users research funding opportunities and prepare structured grant proposal drafts.\n\n### Key Features\n- Grant opportunity research.\n- Opportunity information extraction.\n- AI-assisted grant writing.\n- Structured report generation.\n- Research workflow and source handling.\n- Model fallback handling.\n\n### Technical Implementation\n- Python.\n- Flask.\n- Groq API.\n- Google Gemini API.\n- Generative AI workflows.\n- Vercel deployment.",
    thumbnail_url: "",
    github_url: "https://github.com/antalaraj/AI-Grant-Writer-Assistant",
    live_demo_url: "https://grant-writer-assistant.vercel.app/",
    is_featured: true,
    display_order: 2,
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
    id: "3",
    title: "Board Meeting Decisions Tracker",
    slug: "board-meeting-decisions-tracker",
    short_description:
      "An AI-assisted meeting intelligence application for analyzing meeting documents, extracting decisions, summarizing discussions, and tracking action items.",
    full_description:
      "### Overview\nBoard Meeting Decisions Tracker is an AI-powered application designed to make meeting information easier to understand and manage.\n\n### Key Features\n- Meeting document analysis.\n- AI-powered document question answering.\n- Meeting summaries.\n- Decision extraction.\n- Action item identification.\n- Information retrieval from documents.\n\n### Technical Implementation\n- Python.\n- Streamlit.\n- Google Gemini API.\n- ChromaDB.\n- Retrieval-Augmented Generation concepts.",
    thumbnail_url: "",
    github_url: "https://github.com/antalaraj/Board-Meeting-Decisions-Tracker",
    live_demo_url: "",
    is_featured: true,
    display_order: 3,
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
    id: "4",
    title: "AI Fitness Planner",
    slug: "ai-fitness-planner",
    short_description:
      "An AI-powered fitness planning application that generates structured workout, nutrition, and fitness planning reports.",
    full_description:
      "### Overview\nAI Fitness Planner is an AI-based web application designed to assist users with personalized fitness planning and structured reports.\n\n### Key Features\n- AI-assisted fitness planning.\n- Workout planning.\n- Nutrition planning.\n- Structured fitness recommendations.\n- PDF report generation.\n\n### Technical Implementation\n- Python.\n- Flask.\n- Groq API.\n- JavaScript.\n- PDF generation.\n- Vercel deployment.",
    thumbnail_url: "",
    github_url: "https://github.com/antalaraj/AI-Fitness-App",
    live_demo_url: "https://ai-fitness-app.vercel.app",
    is_featured: true,
    display_order: 4,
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
    id: "5",
    title: "GramBazaar",
    slug: "grambazaar",
    short_description:
      "A digital marketplace project focused on Self Help Groups, product management, online commerce, and digital business support.",
    full_description:
      "### Overview\nGramBazaar is a digital marketplace concept designed to support Self Help Groups and their products.\n\n### Key Features\n- Product browsing and management.\n- SHG and product information.\n- Order and inventory workflows.\n- Sales management.\n- Business support concepts.\n\n### Technical Implementation\n- Python.\n- Django.\n- Django REST Framework.\n- HTML, CSS and JavaScript.\n- Bootstrap.\n- Machine learning and NLP-related components.",
    thumbnail_url: "",
    github_url: "https://github.com/antalaraj/Grambazaar",
    live_demo_url: "",
    is_featured: true,
    display_order: 5,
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
    id: "6",
    title: "Road Surface Damage Detection",
    slug: "road-surface-damage-detection",
    short_description:
      "A computer vision and machine learning project for analyzing road surface images and identifying different types of road damage.",
    full_description:
      "### Overview\nRoad Surface Damage Detection applies computer vision and machine learning techniques to road image analysis.\n\n### Key Features\n- Road image preprocessing.\n- Surface damage analysis.\n- Crack and damage segmentation.\n- Texture feature extraction.\n- Damage severity analysis.\n- Interactive dashboard.\n\n### Technical Implementation\n- Python.\n- OpenCV.\n- Local Binary Patterns.\n- Random Forest.\n- NumPy and Pandas.\n- scikit-learn.\n- Streamlit.",
    thumbnail_url: "",
    github_url: "https://github.com/antalaraj/Road-Surface-Damage-Detection",
    live_demo_url: "",
    is_featured: true,
    display_order: 6,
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
    name: "Programming",
    slug: "programming",
    display_order: 1,
    skills: [
      { id: "s1", name: "Python", proficiency: 1, icon_name: "Terminal", display_order: 1, is_visible: true },
      { id: "s2", name: "SQL", proficiency: 1, icon_name: "Database", display_order: 2, is_visible: true },
      { id: "s3", name: "JavaScript", proficiency: 1, icon_name: "Code2", display_order: 3, is_visible: true },
      { id: "s4", name: "PHP", proficiency: 1, icon_name: "FileCode", display_order: 4, is_visible: true },
    ],
  },
  {
    id: "cat-2",
    name: "Artificial Intelligence",
    slug: "artificial-intelligence",
    display_order: 2,
    skills: [
      { id: "s5", name: "Machine Learning", proficiency: 1, icon_name: "Brain", display_order: 1, is_visible: true },
      { id: "s6", name: "Generative AI", proficiency: 1, icon_name: "Sparkles", display_order: 2, is_visible: true },
      { id: "s7", name: "Agentic AI", proficiency: 1, icon_name: "Workflow", display_order: 3, is_visible: true },
      { id: "s8", name: "Large Language Models", proficiency: 1, icon_name: "MessageSquareCode", display_order: 4, is_visible: true },
      { id: "s9", name: "Retrieval-Augmented Generation", proficiency: 1, icon_name: "BookOpen", display_order: 5, is_visible: true },
      { id: "s10", name: "Computer Vision", proficiency: 1, icon_name: "Eye", display_order: 6, is_visible: true },
    ],
  },
  {
    id: "cat-3",
    name: "Frameworks & Tools",
    slug: "frameworks-and-tools",
    display_order: 3,
    skills: [
      { id: "s11", name: "LangChain", proficiency: 1, icon_name: "Workflow", display_order: 1, is_visible: true },
      { id: "s12", name: "LangGraph", proficiency: 1, icon_name: "Share2", display_order: 2, is_visible: true },
      { id: "s13", name: "Scikit-learn", proficiency: 1, icon_name: "Cpu", display_order: 3, is_visible: true },
      { id: "s14", name: "Pandas", proficiency: 1, icon_name: "LineChart", display_order: 4, is_visible: true },
      { id: "s15", name: "NumPy", proficiency: 1, icon_name: "Binary", display_order: 5, is_visible: true },
      { id: "s16", name: "PyTorch", proficiency: 1, icon_name: "Layers", display_order: 6, is_visible: true },
      { id: "s17", name: "OpenCV", proficiency: 1, icon_name: "Eye", display_order: 7, is_visible: true },
      { id: "s18", name: "FastAPI / Django / Flask", proficiency: 1, icon_name: "Server", display_order: 8, is_visible: true },
    ],
  },
  {
    id: "cat-4",
    name: "Data & Infrastructure",
    slug: "data-and-infrastructure",
    display_order: 4,
    skills: [
      { id: "s19", name: "MySQL", proficiency: 1, icon_name: "Database", display_order: 1, is_visible: true },
      { id: "s20", name: "DynamoDB", proficiency: 1, icon_name: "HardDrive", display_order: 2, is_visible: true },
      { id: "s21", name: "ChromaDB", proficiency: 1, icon_name: "Database", display_order: 3, is_visible: true },
      { id: "s22", name: "Git & GitHub", proficiency: 1, icon_name: "GitBranch", display_order: 4, is_visible: true },
      { id: "s23", name: "AWS SES", proficiency: 1, icon_name: "Cloud", display_order: 5, is_visible: true },
      { id: "s24", name: "Vercel", proficiency: 1, icon_name: "Cloud", display_order: 6, is_visible: true },
      { id: "s25", name: "Streamlit", proficiency: 1, icon_name: "Activity", display_order: 7, is_visible: true },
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
      "Worked as an AI Engineer Intern at OpenSpectrum AI Private Limited, contributing to Luma Assistant and AI-powered ERP functionality.",
    responsibilities: [
      "Worked on the design and development of Luma Assistant.",
      "Integrated Google Gemini API into AI assistant workflows.",
      "Worked on AI-powered features for the Luma ERP / FarmERP application.",
      "Contributed to AWS SES email integration for application workflows.",
      "Worked on Smart Glasses integration with AI-powered functionality.",
      "Improved assistant response formatting, business context retrieval, and multi-module reasoning.",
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
      "Pursuing postgraduate studies in Artificial Intelligence and Data Science, focusing on AI systems, machine learning, data analytics, and applied intelligence.",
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
      "Completed Bachelor of Computer Applications (BCA) from LJ University, Ahmedabad, building a foundation in programming, databases, and software applications.",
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
    "Raj Antala — AI Engineer and PGDM student in Artificial Intelligence & Data Science. Focused on Generative AI, Agentic AI, Machine Learning, Computer Vision, and intelligent software systems.",
  copyright_text: `© ${new Date().getFullYear()} Raj Antala. All rights reserved.`,
  is_visible: true,
  social_links: [
    { platform: "GitHub", url: "https://github.com/antalaraj", icon: "Github" },
    { platform: "LinkedIn", url: "https://www.linkedin.com/in/antalaraj/", icon: "Linkedin" },
    { platform: "Email", url: "mailto:antalaraj214@gmail.com", icon: "Mail" },
  ],
};
