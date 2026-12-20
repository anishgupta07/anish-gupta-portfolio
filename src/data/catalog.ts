import { layers } from "./network";
const studies = [
  {
    name: "Waymark",
    url: "https://github.com/anishgupta07/waymark-adaptive-rag",
    summary:
      "Waymark answers questions using your documents or the web and checks whether the sources support its answers.",
    problem:
      "A question about a document needs a different source from a question about today’s news.",
    solution:
      "I built a router that chooses where to look and checks the answer before returning it.",
    architecture:
      "LangGraph coordinates the search and checks. FastAPI sends progress updates as the answer takes shape.",
    challenges:
      "A search for an exact product code works differently from a search for an idea.",
    decisions:
      "I combined keyword and meaning-based search so either kind of match can bring a useful passage to the top.",
    stack: [
      "LangGraph",
      "LangChain",
      "Adaptive RAG",
      "Corrective RAG",
      "Retrieval Augmented Generation",
      "Hybrid retrieval",
      "FAISS",
      "BM25",
      "FastAPI",
      "Structured outputs",
      "Model evaluation",
    ],
  },
  {
    name: "GenomeDL",
    url: "https://github.com/anishgupta07/Deep-Learning-project",
    summary:
      "I compared how well a model classifies genetic variants linked to hereditary cancer with and without protein sequence data.",
    problem:
      "The recorded features of a genetic variant and the protein sequence tell us different things.",
    solution:
      "I compared a model that combines both inputs with models that use just one.",
    architecture:
      "A PyTorch network called FusionResNet combines the inputs. A separate step adjusts the confidence scores.",
    challenges:
      "Related examples can make a model look better than it is if they appear in both training and test data.",
    decisions:
      "I checked each input separately and compared confidence scores with actual results. This is a research experiment.",
    stack: [
      "PyTorch",
      "Scikit-learn",
      "NumPy",
      "Pandas",
      "Residual networks",
      "Neural networks",
      "Multimodal fusion",
      "Protein language models",
      "Model evaluation",
    ],
  },
  {
    name: "NotesGen AI",
    url: "https://github.com/anishgupta07/NotesGen_AI",
    summary:
      "NotesGen AI turns lectures into study notes and points you back to the relevant passage when you ask a question.",
    problem:
      "Finding one explanation in an hour-long recording can take several tries.",
    solution:
      "I used captions or transcribed audio to create searchable notes organized by topic.",
    architecture:
      "The React app sends lectures to FastAPI. The server prepares the transcript and stores notes in SQLite.",
    challenges:
      "A long lecture can exceed the amount of text the model can read at once.",
    decisions:
      "I split lectures by topic and kept track of how much text each request used.",
    stack: [
      "LangChain",
      "Retrieval Augmented Generation",
      "FastAPI",
      "SQLite",
      "React",
      "TypeScript",
      "LangSmith",
      "Guardrails",
      "REST APIs",
    ],
  },
  {
    name: "CineBook",
    url: "https://github.com/anishgupta07/CineBook-Seat-Booking-System-",
    summary:
      "I built a movie ticket service that prevents double bookings when several people choose the same seat.",
    problem:
      "What if two people tap Book at once, or someone taps again because the first reply was slow?",
    solution:
      "I lock the seat while saving a booking and use a request ID to recognize retries.",
    architecture:
      "Spring Boot saves bookings in PostgreSQL. Redis keeps a short-lived copy of the seat map and helps limit repeated requests.",
    challenges:
      "The seat map needs to load quickly, even while people are making reservations.",
    decisions:
      "The database makes the final decision about availability. After a booking, I clear the old seat map from Redis.",
    stack: [
      "Spring Boot",
      "Spring Data JPA",
      "Spring Security",
      "PostgreSQL",
      "Redis",
      "Caching",
      "Idempotency",
      "Rate limiting",
      "Optimistic locking",
      "Pessimistic locking",
      "Concurrency control",
      "REST APIs",
      "Maven",
      "Docker Compose",
    ],
  },
  {
    name: "CareerAI",
    url: "https://github.com/anishgupta07/CareerAI-app",
    summary:
      "CareerAI reviews your resume and suggests what to learn next for the job you want.",
    problem:
      "A list of missing skills can leave someone wondering where to start.",
    solution:
      "I paired resume feedback with a learning plan broken into milestones.",
    architecture:
      "The Android app calls a Spring Boot service. It asks Gemini for feedback and saves the results in PostgreSQL.",
    challenges:
      "The app needs to know which parts of a response belong on each screen.",
    decisions:
      "I check the structure of Gemini’s response before saving it. OkHttp handles sign-in information for each request.",
    stack: [
      "Kotlin",
      "Android",
      "Jetpack Compose",
      "MVVM",
      "Retrofit",
      "Coroutines and Flow",
      "Spring Boot",
      "Spring Security",
      "JWT",
      "PostgreSQL",
      "Docker Compose",
      "Structured outputs",
      "REST APIs",
    ],
  },
  {
    name: "Voyagent",
    url: "https://github.com/anishgupta07/Voyagent",
    summary:
      "Voyagent plans trips using sample flights, hotels and weather forecasts.",
    problem:
      "Looking up a flight and booking it are two different decisions.",
    solution:
      "I let the assistant compare options and ask for approval before the simulated booking.",
    architecture:
      "I wrote a LangChain loop that lets Mistral call three simulated travel tools.",
    challenges:
      "When a long chat gets summarized, a tool’s response can lose its connection to the original question.",
    decisions:
      "I keep each tool request with its result and check for approval before running the booking step.",
    stack: [
      "LangChain",
      "Tool calling",
      "Human-in-the-loop",
      "Guardrails",
      "Structured outputs",
    ],
  },
];
export const projectSlug = (name: string) =>
  name.toLowerCase().replaceAll(" ", "-");

export type ProjectOutcome = { value: string; label: string };

// Verified metrics and scope from the latest role-specific resumes and repository READMEs.
export const projectOutcomes: Record<string, ProjectOutcome[]> = {
  Waymark: [
    { value: "94.2%", label: "Faithfulness · 4 questions (preliminary)" },
    { value: "91.8%", label: "Relevance · 4 questions (preliminary)" },
    { value: "3 routes", label: "Docs · Web · Direct" },
  ],
  GenomeDL: [
    { value: "3 setups", label: "Input combinations tested" },
    { value: "Combined", label: "Variant and protein data" },
    { value: "Research", label: "Not clinically validated" },
  ],
  "NotesGen AI": [
    { value: "3 inputs", label: "Video · Captions · Audio" },
    { value: "20 blocks", label: "6 subject templates" },
    { value: "5 layers", label: "Cache for faster repeat requests" },
  ],
  CineBook: [
    { value: "1 booking", label: "100 simultaneous attempts" },
    { value: "27 tests", label: "PostgreSQL and Redis" },
    { value: "10 sec", label: "Seat map cache lifetime" },
  ],
  CareerAI: [
    { value: "10 routes", label: "Spring Boot endpoints" },
    { value: "3 tables", label: "PostgreSQL schema" },
    { value: "2 AI flows", label: "Resume review and plans" },
  ],
  Voyagent: [
    { value: "3 tools", label: "Simulated travel APIs" },
    { value: "Approval", label: "You decide whether to proceed" },
    { value: "Custom", label: "LangChain workflow" },
  ],
};

// Scope and test results from the portfolio and role-specific resumes.
export const highlights: Record<string, string> = {
  Waymark: "Preliminary test on four questions: 94.2% faithfulness to sources and 91.8% relevance to the question.",
  CineBook: "I sent 100 simultaneous requests for one seat. Exactly one succeeded. I also wrote 27 integration tests.",
  "NotesGen AI": "Students can use video, captions or audio and choose from six subject templates.",
  GenomeDL: "I tested three model setups on held-out data. This research has no clinical validation.",
  CareerAI: "I connected the Android app to 10 Spring Boot endpoints and validated AI feedback before saving it.",
  Voyagent: "You can review and approve the itinerary before the app simulates a booking.",
};

export const projects = studies.map((study, index) => ({
  ...study,
  features:
    index === 3
      ? [
          "Transactional seat booking",
          "Cache eviction after booking",
          "Idempotent API requests",
          "Per-user rate limiting",
        ]
      : layers[3].nodes[index].items,
}));
// Keep the original study indices paired with their features and 3D demos.
const projectOrder = ["Waymark", "CineBook", "NotesGen AI", "GenomeDL", "CareerAI", "Voyagent"];
export const projectRank = (name: string) => {
  const rank = projectOrder.indexOf(name);
  return rank < 0 ? projectOrder.length : rank;
};
export const orderedProjects = [...projects].sort((a, b) => projectRank(a.name) - projectRank(b.name));

export const otherProjects: { name: string; url: string; stack: string[] }[] = [
  {
    name: "Task Manager API",
    url: "https://github.com/anishgupta07/TaskManagerAPI",
    stack: [],
  },
  {
    name: "Movie Recommendation System",
    url: "https://github.com/anishgupta07/Movie-Recommendation-System",
    stack: [],
  },
  {
    name: "Mental Health Score",
    url: "https://github.com/anishgupta07/Mental-Health-Score",
    stack: [],
  },
  {
    name: "Newzy",
    url: "https://github.com/anishgupta07/news-app",
    stack: [],
  },
  {
    name: "Chat App",
    url: "https://github.com/anishgupta07/chat-app",
    stack: [],
  },
  {
    name: "Expense Tracker",
    url: "https://github.com/anishgupta07/expense-tracker",
    stack: [],
  },
];
export const contactLinks = [
  { label: "GitHub", url: "https://github.com/anishgupta07" },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/anishgupta0708" },
  { label: "Email", url: "mailto:anishgupta487@gmail.com" },
];
export const learningProjects: Record<string, { name: string; url: string }[]> = {
  ml: [
    ...projects.filter((p) => p.name === "CareerAI"),
    { name: "Notes App", url: "https://github.com/anishgupta07/notes_app" },
    ...otherProjects.filter((p) => ["Expense Tracker", "Newzy", "Chat App"].includes(p.name)),
  ],
  dl: [
    { name: "Notes CRUD API", url: "https://github.com/anishgupta07/notes-api-crud" },
    otherProjects[0],
    { name: "WebSocket Chat App", url: "https://github.com/anishgupta07/websocket-chat-app" },
    ...projects.filter((p) => ["CareerAI", "CineBook"].includes(p.name)),
  ],
  agents: otherProjects.filter((p) => ["Mental Health Score", "Movie Recommendation System"].includes(p.name)),
  backend: projects.filter((p) => p.name === "GenomeDL"),
  systems: projects.filter((p) => ["CareerAI", "NotesGen AI"].includes(p.name)),
  android: projects.filter((p) => ["Waymark", "Voyagent"].includes(p.name)),
};
