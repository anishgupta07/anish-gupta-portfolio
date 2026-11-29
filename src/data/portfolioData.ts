import { projects, contactLinks } from "./catalog";
export type Point = [number, number, number];
export type Layer = "Input" | "Skills" | "Projects" | "Output";
type Core = {
  id: string;
  title: string;
  layer: Layer;
  position: Point;
  color: string;
  description: string;
  tags: string[];
  model: string;
};
export type ProjectNeuron = Core & {
  layer: "Projects";
  dependencies: string[];
  flow: [string, string, string];
  stages: [string, string, string];
  url: string;
};
export type Neuron =
  (Core & { layer: "Input" | "Skills" | "Output" }) | ProjectNeuron;
const skills: [string, string, Point, string[], string, string][] = [
  [
    "programming",
    "Programming",
    [-0.98, 0.83, 0.5],
    ["Python", "Java", "Kotlin", "C++", "TypeScript", "SQL"],
    "I use typed models and small, testable functions to turn algorithms into applications.",
    "polyhedron",
  ],
  [
    "algorithms",
    "Data Structures & Algorithms",
    [-0.74, 0.34, -0.44],
    ["Graphs", "Dynamic programming", "Trees", "Algorithmic optimization"],
    "400+ LeetCode problems solved. I study how data structures change the cost of a solution.",
    "tree",
  ],
  [
    "ml",
    "Machine Learning",
    [-0.98, -0.36, 0.45],
    [
      "Scikit-learn",
      "Feature engineering",
      "Predictive modeling",
      "Pandas",
      "NumPy",
    ],
    "I build feature pipelines and evaluate how predictions hold up on unseen data.",
    "scatter",
  ],
  [
    "dl",
    "Deep Learning",
    [-0.28, 1.04, -0.14],
    ["PyTorch", "Neural architectures", "Multimodal learning", "Embeddings"],
    "I combine learned representations with structured features and evaluate the contribution of each modality.",
    "lattice",
  ],
  [
    "agents",
    "Agentic AI",
    [-0.15, 0.31, 0.68],
    ["LangGraph", "Adaptive RAG", "Tool calling", "Guardrails", "LangSmith"],
    "I design workflows that choose tools, retrieve context and check whether evidence supports an answer.",
    "agent",
  ],
  [
    "backend",
    "Backend Development",
    [-0.3, -0.58, -0.39],
    [
      "Spring Boot",
      "FastAPI",
      "PostgreSQL",
      "JWT authentication",
      "REST APIs",
      "Concurrency",
    ],
    "I build service APIs with explicit authentication, transaction boundaries and repeatable operations.",
    "services",
  ],
  [
    "systems",
    "System Design",
    [0.43, 0.88, 0.37],
    [
      "Distributed systems",
      "Caching",
      "High-concurrency locking",
      "Microservices",
    ],
    "I explore how to keep shared state consistent while many requests arrive together.",
    "cluster",
  ],
  [
    "android",
    "Android Development",
    [0.38, 0.15, -0.57],
    [
      "Kotlin",
      "Jetpack Compose",
      "MVVM",
      "Hilt",
      "Room",
      "Retrofit",
      "Material 3",
    ],
    "I connect mobile screens to backend services through predictable application state.",
    "android",
  ],
  [
    "devops",
    "DevOps",
    [0.45, -0.5, 0.47],
    ["Docker", "CI/CD pipelines", "Linux", "Git", "Cloud deployment"],
    "I use reproducible environments, source control and automated delivery workflows.",
    "containers",
  ],
];
const demos: [
  string,
  Point,
  string[],
  [string, string, string],
  [string, string, string],
][] = [
  [
    "Waymark — Adaptive RAG",
    [1.04, 0.92, -0.35],
    ["programming", "ml", "agents", "backend"],
    ["Route", "Retrieve", "Verify"],
    [
      "A document question is routed to its index.",
      "Keyword and semantic results are merged.",
      "The answer is checked against its evidence.",
    ],
  ],
  [
    "GenomeDL — Multimodal Deep Learning",
    [1.04, 0.26, 0.62],
    ["programming", "ml", "dl"],
    ["Encode", "Fuse", "Evaluate"],
    [
      "Protein representations and variant annotations enter the pipeline.",
      "FusionResNet combines the modalities.",
      "Held-out predictions are evaluated and calibrated.",
    ],
  ],
  [
    "NotesGen AI",
    [0.96, -0.52, -0.41],
    ["programming", "dl", "agents", "backend"],
    ["Ingest", "Summarize", "Retrieve"],
    [
      "A lecture transcript is divided into manageable sections.",
      "A language model produces structured study notes.",
      "Follow-up questions retrieve the relevant passages.",
    ],
  ],
  [
    "CineBook — Concurrent Seat Booking System",
    [1.73, 0.58, 0.31],
    ["programming", "algorithms", "backend", "systems", "devops"],
    ["Request", "Lock", "Commit"],
    [
      "A reservation request carries an idempotency key.",
      "The service locks the selected seat inside a transaction.",
      "The booking is recorded and the seat cache is invalidated.",
    ],
  ],
  [
    "CareerAI",
    [1.77, -0.02, -0.39],
    ["programming", "agents", "backend", "systems"],
    ["Profile", "Generate", "Validate"],
    [
      "Career goals enter through the Android client.",
      "The backend requests a personalized roadmap.",
      "A structured response is validated for display.",
    ],
  ],
  [
    "Voyagent",
    [1.63, -0.43, 0.34],
    ["programming", "agents", "backend", "android"],
    ["Plan", "Use tools", "Approve"],
    [
      "A conversation establishes the travel requirements.",
      "The agent calls simulated travel tools.",
      "A booking action pauses for human approval.",
    ],
  ],
];
export const neurons: Neuron[] = [
  {
    id: "identity",
    title: "Anish Gupta",
    layer: "Input",
    position: [-2.05, 0.32, 0.12],
    color: "#55dfff",
    description: "AI/ML & Backend Developer",
    tags: [],
    model: "identity",
  },
  {
    id: "education",
    title: "Education",
    layer: "Input",
    position: [-1.61, 0.8, -0.28],
    color: "#55dfff",
    description: "B.Tech in Electronics and Computer Science",
    tags: ["Ramdeobaba University"],
    model: "education",
  },
  {
    id: "goal",
    title: "Career Goal",
    layer: "Input",
    position: [-1.61, -0.35, -0.22],
    color: "#55dfff",
    description:
      "Becoming an AI Engineer and building intelligent, scalable software systems.",
    tags: [],
    model: "goal",
  },
  ...skills.map(([id, title, position, tags, description, model]) => ({
    id,
    title,
    layer: "Skills" as const,
    position,
    tags,
    description,
    model,
    color: "#9583ff",
  })),
  ...demos.map(([title, position, dependencies, flow, stages], i) => ({
    id: projects[i].name.toLowerCase().replaceAll(" ", "-"),
    title,
    position,
    dependencies,
    flow,
    stages,
    layer: "Projects" as const,
    color: "#ce7dff",
    tags: projects[i].stack.slice(0, 4),
    description: projects[i].summary,
    url: projects[i].url,
    model: ["agent", "lattice", "education", "cluster", "android", "goal"][i],
  })),
  {
    id: "resume",
    title: "Resume",
    layer: "Output",
    position: [-1.42, -0.7, 0.66],
    color: "#68f2bf",
    description: "Forward Pass Complete. The model is still learning.",
    tags: [],
    model: "document",
  },
];
export const resume = {
  name: "Anish Gupta",
  role: "AI/ML & Backend Developer",
  education:
    "B.Tech in Electronics and Computer Science, Ramdeobaba University",
  skills: skills.map((s) => ({ title: s[1], tools: s[3] })),
  projects: projects.map((p) => ({
    name: p.name,
    summary: p.summary,
    url: p.url,
  })),
  contact: contactLinks,
};
