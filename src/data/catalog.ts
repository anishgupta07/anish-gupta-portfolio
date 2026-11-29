import { layers } from "./network";
const studies = [
  {
    name: "Waymark",
    url: "https://github.com/anishgupta07/waymark-adaptive-rag",
    summary:
      "Waymark routes a question to documents or web search, combines keyword and vector matches, and checks whether the evidence supports its answer.",
    problem:
      "A single retrieval strategy handles factual lookups, general questions and time-sensitive queries poorly.",
    solution:
      "Route questions to a document index, direct generation or web search, then evaluate the answer.",
    architecture:
      "A LangGraph state machine coordinates routing, retrieval, generation and verification. The API streams progress to the client.",
    challenges:
      "Exact identifiers and paraphrases can produce very different retrieval results.",
    decisions:
      "Combine lexical and semantic rankings through reciprocal rank fusion, then check whether the retrieved context supports the answer.",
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
      "GenomeDL explores hereditary cancer variant classification by combining variant annotations with protein embeddings. I compared how each input contributed to predictions.",
    problem:
      "Structured variant annotations and protein representations capture different signals.",
    solution:
      "Combine the two representations in a residual fusion model and evaluate held-out predictions.",
    architecture:
      "A preprocessing pipeline produces model inputs. FusionResNet brings the modalities together in PyTorch and a calibration stage adjusts confidence estimates.",
    challenges:
      "Understanding generalization requires separating related examples and examining each modality’s contribution.",
    decisions:
      "Compare ablations and evaluate calibration alongside classification performance. The reported evaluations are research experiments.",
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
      "NotesGen AI turns long lectures into structured study notes. Its tutor retrieves transcript passages so students can revisit a specific explanation.",
    problem:
      "Long lectures make it difficult to recover a particular explanation or revisit a topic.",
    solution:
      "Ingest captions or transcribe audio, split the lecture into sections and create a searchable study resource.",
    architecture:
      "A React and TypeScript client calls FastAPI. The backend handles ingestion, LangChain summarization and transcript retrieval with SQLite persistence.",
    challenges:
      "Long transcripts can exceed model limits, while follow-up answers need to stay tied to the lecture.",
    decisions:
      "Chunk the transcript, retain chapter context and monitor token use during model calls.",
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
      "CineBook handles competing requests for the same cinema seat. Database locks protect reservations, and repeat requests return the original booking.",
    problem:
      "Multiple customers may request the same seat or retry a booking after a delayed response.",
    solution:
      "Coordinate seat updates inside a database transaction and reuse the result of an idempotent request.",
    architecture:
      "Spring Boot services use JPA and PostgreSQL for authoritative booking state, with Redis supporting caching and request limits.",
    challenges:
      "Prevent double booking while keeping read-heavy seat maps responsive.",
    decisions:
      "Use database locks in the booking path. Redisson distributed locking is documented as an extension point.",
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
      "CareerAI connects an Android app to a Spring Boot API for resume feedback and personalized learning roadmaps. I explored how to turn model output into usable screens.",
    problem:
      "Candidates need feedback and a practical plan tailored to their goals.",
    solution:
      "Generate structured career roadmaps and resume feedback through a mobile interface.",
    architecture:
      "The Compose client calls a Spring Boot backend through Retrofit. The backend integrates Gemini and stores user data in PostgreSQL.",
    challenges:
      "Generated responses need a predictable shape for persistence and display.",
    decisions:
      "Validate structured model output and encapsulate authentication headers in an OkHttp interceptor.",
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
      "Voyagent turns travel requests into structured itineraries with LangChain and Mistral. The agent looks up options and asks for approval before a simulated booking.",
    problem:
      "Travel planning combines multi-step lookups with actions that require user consent.",
    solution:
      "Let a conversational agent gather itinerary details and pause before a booking action.",
    architecture:
      "A manually orchestrated LangChain loop connects a Mistral model to mock flight, hotel and weather tools.",
    challenges:
      "Conversation summarization must preserve tool-call and result ordering.",
    decisions:
      "Gate the booking tool behind human approval and validate input and output around the agent loop.",
    stack: [
      "LangChain",
      "Tool calling",
      "Human-in-the-loop",
      "Guardrails",
      "Structured outputs",
    ],
  },
];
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
