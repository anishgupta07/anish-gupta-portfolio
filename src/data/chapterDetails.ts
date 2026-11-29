export type SkillNote = { label: string; text: string };

export const learningProgression = [
  { id: "programming", label: "C Programming" },
  { id: "algorithms", label: "Java & OOP" },
  { id: "ml", label: "Kotlin & Android" },
  { id: "dl", label: "Spring Boot" },
  { id: "ai", label: "ML · DL · Gen AI · Agentic AI" },
] as const;

export const aiLearningAreas = [
  { id: "agents", label: "Machine Learning", focus: "Tabular features & classical models" },
  { id: "backend", label: "Deep Learning", focus: "PyTorch networks & fusion" },
  { id: "systems", label: "Generative AI", focus: "LLMs, embeddings & RAG" },
  { id: "android", label: "Agentic AI", focus: "Routing, tool calls & approval" },
] as const;

export const skillNotes: Record<string, SkillNote[]> = {
  ml: [
    {
      label: "UI and navigation",
      text: "Jetpack Compose declarative screens, state hoisting, and multi-screen Navigation",
    },
    {
      label: "Architecture",
      text: "MVVM separation with ViewModels and Dagger Hilt dependency injection",
    },
    {
      label: "Coroutines and asynchronous operations",
      text: "Structured concurrency with Kotlin Coroutines and Flow for reactive UI state",
    },
    {
      label: "Databases and networking",
      text: "Room for offline local persistence; Retrofit and Firebase for remote data",
    },
  ],
  dl: [
    {
      label: "REST APIs",
      text: "Resource routes, request/response DTOs, and consistent HTTP status contracts",
    },
    {
      label: "Controller-service-repository architecture",
      text: "Layered separation between request handling, business rules, and data access",
    },
    {
      label: "Database integration",
      text: "Spring Data JPA, PostgreSQL / SQL persistence, and transactional boundaries",
    },
    {
      label: "Authentication and exception handling",
      text: "Spring Security with JWT validation and centralized exception responses",
    },
  ],
  agents: [
    {
      label: "Frameworks & tools",
      text: "Python, NumPy, Pandas, and Scikit-learn",
    },
    {
      label: "Core concepts",
      text: "Exploratory analysis, feature preprocessing, train/test splits, and held-out evaluation",
    },
  ],
  backend: [
    {
      label: "Frameworks & tools",
      text: "PyTorch, Scikit-learn, NumPy, and Pandas",
    },
    {
      label: "Core concepts",
      text: "Forward propagation, backpropagation, optimization, CNNs, residual fusion, and calibration",
    },
  ],
  systems: [
    {
      label: "Frameworks & tools",
      text: "LangChain, FastAPI, vector indexes, and LangSmith",
    },
    {
      label: "Core concepts",
      text: "Prompting, embeddings, semantic search, chunking, and retrieval-augmented generation",
    },
  ],
  android: [
    {
      label: "Frameworks & tools",
      text: "LangChain, LangGraph, FAISS, BM25, and structured output schemas",
    },
    {
      label: "Core concepts",
      text: "Query routing, hybrid retrieval, tool calling, answer verification, and human-in-the-loop approval",
    },
  ],
};

export const skillFlows: Record<string, { title: string; steps: string[] }> = {
  ml: {
    title: "Android data flow",
    steps: ["Compose UI", "ViewModel (Flow)", "Repository", "Room / Retrofit"],
  },
  dl: {
    title: "Backend request path",
    steps: ["HTTP + JWT", "Controller", "Service", "JPA Repository"],
  },
  agents: {
    title: "ML experiment loop",
    steps: ["Raw dataset", "Preprocess features", "Train model", "Held-out eval"],
  },
  backend: {
    title: "Neural training step",
    steps: ["Input tensors", "Forward pass", "Loss & gradients", "Update weights"],
  },
  systems: {
    title: "RAG pipeline",
    steps: ["User query", "Retrieve chunks", "Grounded prompt", "Cited answer"],
  },
  android: {
    title: "Agent control loop",
    steps: ["Route intent", "Invoke tools", "Verify output", "Approve or respond"],
  },
};

export type ProjectDetail = {
  category: string;
  caption: string;
  learned: string;
  diagramType: "waymark" | "genomedl" | "notesgen" | "cinebook" | "careerai" | "voyagent";
  stages: string[][];
};

export const projectDetails: Record<string, ProjectDetail> = {
  waymark: {
    category: "Adaptive Retrieval · Agentic RAG",
    caption: "Adaptive RAG routing, hybrid retrieval & verification",
    learned:
      "How lexical (BM25) and semantic (FAISS) rankings complement each other via reciprocal rank fusion, and when a generated answer needs verification against retrieved evidence.",
    diagramType: "waymark",
    stages: [
      ["User Question"],
      ["Adaptive Query Router (LangGraph)"],
      ["Document Index (FAISS + BM25)", "Web Search", "Direct Answer"],
      ["LLM Synthesis & Evidence Check"],
      ["Streamed Response (FastAPI)"],
    ],
  },
  genomedl: {
    category: "Multimodal Deep Learning · Research Experiment",
    caption: "Multimodal feature fusion & FusionResNet pipeline",
    learned:
      "How to fuse structured variant annotations with ESM-2 protein representations, run ablation studies against single-modality baselines, and inspect probability calibration.",
    diagramType: "genomedl",
    stages: [
      ["Variant Annotations", "ESM-2 Protein Embeddings"],
      ["Feature Alignment & Fusion"],
      ["FusionResNet (PyTorch)"],
      ["Calibration & Ablation Evaluation"],
    ],
  },
  "notesgen-ai": {
    category: "AI Study Tool · Full-Stack RAG",
    caption: "Lecture ingestion, structured notes & contextual tutoring",
    learned:
      "How transcript chunk boundaries affect note quality, how to monitor token usage across long lectures, and how retrieved passages keep tutor answers grounded.",
    diagramType: "notesgen",
    stages: [
      ["Lecture Captions / Audio"],
      ["Section Chunking"],
      ["LangChain Study Notes", "SQLite Persistence"],
      ["Grounded RAG Tutor"],
    ],
  },
  cinebook: {
    category: "Transactional Backend · Concurrency Control",
    caption: "Seat reservation locking & idempotent booking workflow",
    learned:
      "How pessimistic database locks inside a transaction prevent double booking under concurrent requests, and how idempotency keys safely handle client retries.",
    diagramType: "cinebook",
    stages: [
      ["Booking Request + Idempotency Key"],
      ["Rate Limiter & Idempotency Check"],
      ["DB Transaction + Seat Lock (PostgreSQL)"],
      ["Commit Booking & Evict Redis Cache"],
    ],
  },
  careerai: {
    category: "Android & Backend · AI Integration",
    caption: "Mobile client to structured Gemini feedback",
    learned:
      "How to pass authenticated requests cleanly with an OkHttp interceptor and validate structured LLM responses before persisting and rendering them on Android.",
    diagramType: "careerai",
    stages: [
      ["Jetpack Compose + Retrofit"],
      ["Spring Boot + JWT Security"],
      ["Google Gemini (Structured Output)"],
      ["PostgreSQL & Mobile View"],
    ],
  },
  voyagent: {
    category: "Agentic AI · Tool Calling & HITL",
    caption: "Manual agent orchestration, tool use & human approval",
    learned:
      "How to maintain valid tool-call and tool-result ordering during conversation summarization, and how to gate sensitive booking actions behind explicit human approval.",
    diagramType: "voyagent",
    stages: [
      ["Travel Request"],
      ["Manual LangChain Loop (Mistral AI)"],
      ["Flights Tool", "Hotels Tool", "Weather Tool"],
      ["Itinerary Draft → Human Approval Gate"],
      ["Simulated Booking"],
    ],
  },
};
