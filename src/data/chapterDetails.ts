export type SkillNote = { label: string; text: string };

export const learningProgression = [
  { id: "programming", label: "C Programming" },
  { id: "algorithms", label: "Java" },
  { id: "ml", label: "Kotlin & Android" },
  { id: "dl", label: "Spring Boot" },
  { id: "ai", label: "AI projects" },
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
      label: "Screens",
      text: "I used Jetpack Compose to build screens and keep them in sync as people move through the app.",
    },
    {
      label: "App structure",
      text: "ViewModels manage screen data. Hilt supplies the services they need.",
    },
    {
      label: "Background work",
      text: "Kotlin coroutines let the app fetch data while the screen stays responsive. Flow delivers updates.",
    },
    {
      label: "Storage",
      text: "Room saves notes on the phone. I used Retrofit and Firebase to work with online data.",
    },
  ],
  dl: [
    {
      label: "API design",
      text: "I defined the data each request needs and the response the app gets back.",
    },
    {
      label: "Code structure",
      text: "Controllers receive requests, services apply the rules and repositories talk to the database.",
    },
    {
      label: "Database",
      text: "I used Spring Data JPA and PostgreSQL to save related changes together.",
    },
    {
      label: "Sign-in and errors",
      text: "Spring Security checks login tokens. A shared error handler gives the app consistent feedback.",
    },
  ],
  agents: [
    {
      label: "Tools",
      text: "Python, NumPy, pandas and scikit-learn",
    },
    {
      label: "What I check",
      text: "I look for missing values and compare predictions with known answers on examples the model hasn’t seen.",
    },
  ],
  backend: [
    {
      label: "Tools",
      text: "PyTorch, scikit-learn, NumPy and pandas",
    },
    {
      label: "What I check",
      text: "I compare models and ask whether their confidence scores match how often they’re right.",
    },
  ],
  systems: [
    {
      label: "Tools",
      text: "LangChain, FastAPI, vector search and LangSmith",
    },
    {
      label: "How search works",
      text: "I split a transcript into passages and use embeddings to find ones that mean something similar to the question.",
    },
  ],
  android: [
    {
      label: "Tools",
      text: "LangChain, LangGraph, FAISS and BM25",
    },
    {
      label: "When to ask for help",
      text: "The assistant can look up options on its own. It needs approval before it can simulate a booking.",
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
    title: "How I test a model",
    steps: ["Raw dataset", "Prepare data", "Train model", "Test on new data"],
  },
  backend: {
    title: "How a network learns",
    steps: ["Input data", "Forward pass", "Measure errors", "Update weights"],
  },
  systems: {
    title: "How the tutor answers",
    steps: ["User query", "Find passages", "Add context", "Cited answer"],
  },
  android: {
    title: "How the assistant decides",
    steps: ["Understand the request", "Use a tool", "Check the result", "Ask or respond"],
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
    category: "AI search",
    caption: "How Waymark chooses where to look",
    learned:
      "Keyword search is good at finding exact names. Searching by meaning helps when someone describes the same idea in different words. I combined both rankings using reciprocal rank fusion.",
    diagramType: "waymark",
    stages: [
      ["User Question"],
      ["Choose a source with LangGraph"],
      ["Document Index (FAISS + BM25)", "Web Search", "Direct Answer"],
      ["Write and check the answer"],
      ["Stream the answer with FastAPI"],
    ],
  },
  genomedl: {
    category: "Deep learning research",
    caption: "How I compared two sources of data",
    learned:
      "I trained the model with each input separately and then together. I also checked how closely its confidence scores matched its performance.",
    diagramType: "genomedl",
    stages: [
      ["Variant Annotations", "ESM-2 Protein Embeddings"],
      ["Combine the inputs"],
      ["FusionResNet (PyTorch)"],
      ["Compare predictions and confidence"],
    ],
  },
  "notesgen-ai": {
    category: "Study assistant",
    caption: "From a lecture to searchable notes",
    learned:
      "Splitting a transcript in the middle of an explanation can lose context. I kept related passages together and tracked how much text each request sent to the model.",
    diagramType: "notesgen",
    stages: [
      ["Lecture Captions / Audio"],
      ["Split by topic"],
      ["Create study notes", "Save in SQLite"],
      ["Ask about the lecture"],
    ],
  },
  cinebook: {
    category: "Java backend",
    caption: "What happens when two people pick the same seat",
    learned:
      "A database lock lets one request update a seat at a time. A unique request ID lets the server recognize a retry and return the original booking.",
    diagramType: "cinebook",
    stages: [
      ["Seat request and unique ID"],
      ["Check for retries and request limits"],
      ["Lock the seat in PostgreSQL"],
      ["Save booking and clear the old seat map"],
    ],
  },
  careerai: {
    category: "Android app",
    caption: "From a resume to feedback on your phone",
    learned:
      "I used an OkHttp interceptor to attach login credentials to requests. The server checks the format of the AI feedback before saving it for the app.",
    diagramType: "careerai",
    stages: [
      ["Jetpack Compose + Retrofit"],
      ["Spring Boot + JWT Security"],
      ["Google Gemini (Structured Output)"],
      ["PostgreSQL & Mobile View"],
    ],
  },
  voyagent: {
    category: "Travel assistant",
    caption: "How the assistant plans a trip",
    learned:
      "When I shortened long conversations, I had to keep each tool request with its result. I also made the assistant wait for approval before simulating a booking.",
    diagramType: "voyagent",
    stages: [
      ["Travel Request"],
      ["Plan with Mistral and LangChain"],
      ["Flights Tool", "Hotels Tool", "Weather Tool"],
      ["Review and approve the trip"],
      ["Simulated Booking"],
    ],
  },
};
