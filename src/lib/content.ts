export const profile = {
  name: "Ronit Jain",
  role: "Forward Deployed Engineer",
  location: "Bengaluru, India",
  tagline:
    "I build and deploy voice AI at Gnani.ai for telecom and finance teams. Explore my work on multilingual calls, AI evaluations and backend systems.",
  resumeUrl: "/resume.pdf",
  sourceUrl: "https://github.com/Ronit0104123/portfolio",
};
export const socials = {
  github: "https://github.com/Ronit0104123",
  twitter: "https://x.com/ronitj0104",
  linkedin: "https://www.linkedin.com/in/ronit-jain0104/",
  email: "ronitj0104@gmail.com",
};
/** Vapi assistant that answers in Ronit's cloned voice. Vapi records calls, so say so wherever this appears. */
export const voiceLine = {
  tel: "+19294052244",
  label: "+1 929 405 2244",
  assistant: "613d1786-52a8-41ea-88ba-8f2ad5fbb171",
  /** Public by design: Vapi only accepts it from https://ronitjain.dev, and only for the assistant above. */
  key: "51313119-916d-45f1-9f50-6460764fa581",
  note: "My AI clone answers in my voice, in English or Hindi. It isn’t me. Calls may be recorded.",
  phoneNote: "It’s a US number, so calling from another country is an international call.",
};
export const nav = ["Projects", "Experience", "About", "Contact"].map(
  (label) => ({ label, href: "#" + label.toLowerCase() }),
);
export const conversa = {
  name: "Conversa",
  year: "Dec 2026",
};
export const projects = [
  {
    name: "JustExecute",
    year: "Dec 2025",
    subtitle: "AI startup validation",
    summary:
      "Enter a one-sentence idea and get a market validation report and a 90-day go-to-market plan in under two minutes.",
    details:
      "I built a five-stage LangGraph pipeline that runs parallel Tavily searches and passes structured JSON between stages. Six LangChain tools retrieve supporting evidence from Reddit and Hacker News. Server-sent events stream progress, and Supabase Auth and Postgres handle quotas and guest trials.",
    tags: ["LangGraph", "Groq", "Tavily", "Node.js", "Supabase"],
    github: "https://github.com/Ronit0104123/startup-copilot",
    live: "https://startup-copilot-xi.vercel.app",
  },
  {
    name: "PageLead",
    year: "2026",
    subtitle: "Website chatbot for lead generation",
    summary:
      "Paste a website URL and get an embeddable chatbot that answers visitors from your content and captures leads.",
    details:
      "I built it as a multi-tenant RAG product. Crawled HTML, PDF and DOCX content goes into pgvector for retrieval, with FastAPI and LangChain on the backend, Next.js on the frontend and Supabase for auth and data.",
    tags: ["FastAPI", "Next.js", "LangChain", "pgvector", "Supabase"],
    github: "https://github.com/Ronit0104123/Conversa",
    live: "https://conversa-tawny.vercel.app",
  },
  {
    name: "Vouch",
    year: "2026",
    subtitle: "Portable performance reviews",
    summary:
      "Engineers can share a record of their work across employers, control who sees reviews and respond to feedback.",
    details:
      "A Hermes agent reads each employer’s written feedback and scores it across six dimensions to produce a Vouch Score from 0 to 100.",
    tags: ["React", "Convex", "Hermes Agent", "Dodo Payments"],
    github: "https://github.com/Ronit0104123/Vouch",
    live: "https://vouch-eta-ten.vercel.app",
  },
];
export const experience = [
  {
    org: "Gnani.ai",
    role: profile.role,
    period: "Jun 2026 – Present",
    location: profile.location,
    bullets: [
      "I own delivery for voice agents handling collections and satellite TV calls. When clients reported voicemail detection errors, busy calls and repeated prompts, I traced and fixed issues across the Python backend, prompts and data flow.",
      "I placed second among Forward Deployed Engineers in Gnani.ai’s company-wide Agent Hackathon.",
    ],
  },
  {
    org: "100x",
    label: "100x.bot",
    note: "YC S22 startup",
    role: "AI Agents Developer",
    period: "Aug 2025 – Dec 2025",
    location: profile.location,
    bullets: [
      "I automated NetSuite procure-to-pay workflows, from creating purchase orders to processing vendor bills.",
      "I built long-running JavaScript agents for candidate sourcing and QA and user acceptance testing. The testing agents reduced manual effort by 80%.",
    ],
  },
  {
    org: "GSoC '25 (IHR)",
    role: "Contributor, Internet Health Report",
    period: "May 2025 – Aug 2025",
    location: "Remote",
    bullets: [
      "I extended IYP Browser, a Vue frontend for exploring a Neo4j graph, with real-time node expansion, Cypher autocompletion, embeddable widgets and Plotly.js accessibility visualizations.",
    ],
  },
];
export const skills = {
  Languages: "Python, JavaScript, C++, SQL",
  "AI & ML":
    "LangChain, LangGraph, Pipecat, Voice Agents, LLM Evals, RAG, Embeddings, Qdrant, Prompt Engineering",
  "Frameworks & tools":
    "FastAPI, Node.js, Express, React, Vue, MongoDB, PostgreSQL, Supabase, Neo4j, Firebase, Git",
  Concepts:
    "Data Structures & Algorithms, Object-Oriented Programming, Database Design",
};

export const clippy = {
  name: "Clippy, Revived",
  subtitle: "A Chrome extension for LeetCode and YouTube",
  summary:
    "I built a browser extension that notices when you’re stuck. It offers a hint when you keep failing the same test or replaying the same few seconds of a video.",
  details:
    "Detection runs locally. You opt in separately on each site and choose when to ask for help. On LeetCode, Clippy traces your code against the failing test and highlights the line to examine. You can start with a nudge and ask for a deeper walkthrough.",
  github: "https://github.com/Ronit0104123/clippy-revived",
};
