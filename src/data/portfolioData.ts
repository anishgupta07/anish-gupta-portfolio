import { projects, orderedProjects, projectRank, contactLinks } from "./catalog";
export type Point = [number, number, number];
export type Layer = "Input" | "Skills" | "Projects" | "Output";
type Core = {
  id: string;
  title: string;
  heading?: string;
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
const skills: [string, string, Point, string[], string, string, string][] = [
  [
    "programming",
    "C Programming",
    [-0.98,0.83,0.5],
    ["Control statements","Loops","Functions","Arrays"],
    "I started with small C programs. To find the largest number in a list, for example, I could loop through an array and keep track of the biggest value I’d seen so far.",
    "polyhedron",
    "My first programs in C",
  ],
  [
    "algorithms",
    "Java and objects",
    [-0.74,0.34,-0.44],
    ["Classes and objects","Encapsulation","Inheritance","Polymorphism","Abstraction"],
    "Java taught me how to organize a bigger program. A seat, for example, can keep track of its own availability. Other parts of the app can ask to book it without changing that state directly.",
    "tree",
    "How I organize code in Java",
  ],
  [
    "ml",
    "Kotlin and Android",
    [-0.98,-0.36,0.45],
    ["Jetpack Compose","Navigation","Coroutines and Flow","MVVM","Room","Retrofit","Firebase","Dagger Hilt"],
    "I built a notes app in Kotlin. That meant figuring out what should happen when I saved a note, switched screens or reopened the app without an internet connection.",
    "scatter",
    "From Code to Applications",
  ],
  [
    "dl",
    "Spring Boot Backend",
    [-0.28,1.04,-0.14],
    ["REST APIs","Repositories","Spring Data JPA","SQL","JWT authentication","Exception handling"],
    "What happens after someone taps Book? I used Spring Boot to check the request, apply the booking rules and save the reservation in PostgreSQL.",
    "lattice",
    "Behind the Interface",
  ],
  [
    "agents",
    "Machine Learning",
    [-0.15,0.31,0.68],
    ["Python","NumPy","Pandas","Scikit-learn","Exploratory analysis","Preprocessing","Training and evaluation"],
    "How do I know if a model has learned something useful? I set aside some examples before training, then check how well the model predicts those unseen cases.",
    "agent",
    "Learning from Data",
  ],
  [
    "backend",
    "Deep Learning",
    [-0.3,-0.58,-0.39],
    ["PyTorch","Activations","Forward propagation","Backpropagation","Optimization","CNNs","Evaluation"],
    "I use PyTorch to see how a neural network learns from mistakes. It makes a prediction, measures the error and adjusts the strength of its connections before trying again.",
    "services",
    "Understanding Neural Networks",
  ],
  [
    "systems",
    "Generative AI",
    [0.43,0.88,0.37],
    ["Large language models","Prompt engineering","Embeddings","Vector search","RAG","LangChain"],
    "In NotesGen AI, the tutor looks up the relevant part of a lecture before it answers. That approach is called retrieval-augmented generation, or RAG.",
    "cluster",
    "Exploring Language Models",
  ],
  [
    "android",
    "Agentic AI",
    [0.38,0.15,-0.57],
    ["LangChain","LangGraph","Tool calling","Adaptive and corrective RAG","Hybrid retrieval","Structured outputs","Human-in-the-loop"],
    "Sometimes a model needs a tool to answer a question. In Voyagent, it checks travel options and drafts a plan. The person planning the trip decides whether to go ahead.",
    "android",
    "Exploring Intelligent Agents",
  ],
  [
    "devops",
    "Problem Solving",
    [0.45,-0.5,0.47],
    ["Data structures", "Algorithms"],
    "Alongside my projects, I practice data structures and algorithms on LeetCode. Comparing solutions helps me reason about edge cases and the cost of each approach.",
    "containers",
    "Learning to Think",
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
    ["Prepare data", "Combine", "Test"],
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
    ["Transcribe", "Summarize", "Ask"],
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
    ["Pick a seat", "Lock", "Book"],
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
    heading: "Where It All Began",
    layer: "Input",
    position: [-2.05, 0.32, 0.12],
    color: "#55dfff",
    description: "I’m Anish Gupta, an Electronics and Computer Science student. I started with programming fundamentals, built mobile apps and backend services, and now explore artificial intelligence.",
    tags: [],
    model: "identity",
  },
  {
    id: "education",
    title: "Education",
    layer: "Input",
    position: [-1.61, 0.8, -0.28],
    color: "#55dfff",
    description: "Bachelor of Technology in Electronics and Computer Science",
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
      "My goal is to become an AI Engineer and build intelligent software solutions.",
    tags: [],
    model: "goal",
  },
  ...skills.map(([id, title, position, tags, description, model, heading]) => ({
    id,
    title,
    heading,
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
    heading: projects[i].name,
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
  })).sort((a, b) => projectRank(a.heading) - projectRank(b.heading)),
  {
    id: "resume",
    title: "Resume",
    heading: "The Journey So Far",
    layer: "Output",
    position: [-1.42, -0.7, 0.66],
    color: "#68f2bf",
    description: "I’ve put together a resume for each role. Pick one below, or email me if you’d like to talk about a project.",
    tags: [],
    model: "document",
  },
];
export const resume = {
  name: "Anish Gupta",
  role: "AI and backend development",
  education:
    "B.Tech in Electronics and Computer Science, Ramdeobaba University",
  skills: skills.map((s) => ({ title: s[1], tools: s[3] })),
  projects: orderedProjects.map((p) => ({
    name: p.name,
    summary: p.summary,
    url: p.url,
  })),
  contact: contactLinks,
};
