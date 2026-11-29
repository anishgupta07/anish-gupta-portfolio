export type ResumeTrackId = "ai" | "backend";

export type ResumeTrack = {
  id: ResumeTrackId;
  label: string;
  role: string;
  url: string;
  filename: string;
  summary: string;
  projects: { name: string; stack: string; url: string; points: string[] }[];
  skills: { label: string; items: string }[];
};

export const RESUME_TRACKS: ResumeTrack[] = [
  {
    id: "ai",
    label: "AI Engineer",
    role: "AI Engineer | Generative AI Developer",
    url: "/resumes/Anish_Gupta_AI_Engineer_Resume.pdf",
    filename: "Anish_Gupta_AI_Engineer_Resume.pdf",
    summary:
      "Electronics and Computer Science undergraduate at Ramdeobaba University (CGPA 9.22), seeking an AI engineering role. Built LLM applications with Python, LangChain, LangGraph and FastAPI, including an adaptive RAG question-answering system and a lecture-to-notes app deployed on Render. Also integrated Google Gemini through Spring AI in an Android career guidance app.",
    projects: [
      {
        name: "WayMark Adaptive RAG – Intelligent Retrieval System",
        stack: "Python · LangGraph · FastAPI · FAISS · BM25 · Tavily · LLMs",
        url: "https://github.com/anishgupta07/waymark-adaptive-rag",
        points: [
          "Adaptive QA routing across document retrieval, direct LLM response, and web search.",
          "FAISS vector search + BM25 keyword search combined with Reciprocal Rank Fusion (RRF).",
          "Query rewriting, relevance checks, answer verification, and Server-Sent Events (SSE) tracing.",
        ],
      },
      {
        name: "NotesGen AI – AI-Powered Lecture-to-Notes Application",
        stack: "Python · LangChain · Whisper · TF-IDF · FastAPI · JWT",
        url: "https://github.com/anishgupta07/NotesGen_AI",
        points: [
          "Converts YouTube videos and uploaded audio/video into structured study notes and Q&A.",
          "Whisper transcription, chapter-wise LLM notes, and TF-IDF transcript retrieval with video-chat isolation.",
          "Deployed on Render with JWT authentication, PBKDF2 hashing, and BYOK support.",
        ],
      },
      {
        name: "CareerAI – AI-Powered Career Guidance Platform",
        stack: "Spring AI · Google Gemini · Spring Boot · Kotlin · Jetpack Compose",
        url: "https://github.com/anishgupta07/CareerAI-app",
        points: [
          "Integrated Google Gemini via Spring AI for career roadmap generation and ATS resume analysis.",
          "Validated structured LLM JSON outputs stored in PostgreSQL and rendered in Compose via Retrofit and MVVM.",
        ],
      },
    ],
    skills: [
      { label: "Programming Languages", items: "Python, Java, Kotlin, C" },
      { label: "AI & Generative AI", items: "Generative AI, LLMs, RAG, Prompt Engineering" },
      { label: "Frameworks", items: "LangChain, LangGraph, FastAPI, Spring AI" },
      { label: "Retrieval & Search", items: "FAISS, BM25, TF-IDF, Hybrid Search, RRF" },
      { label: "AI Integration", items: "Google Gemini, Groq, Tavily, Whisper" },
      { label: "Databases & Backend", items: "PostgreSQL, SQLite, Redis, REST APIs, Spring Boot, JWT" },
    ],
  },
  {
    id: "backend",
    label: "Java Backend",
    role: "Java Backend Developer | Spring Boot",
    url: "/resumes/Anish_Gupta_Java_Backend_Resume.pdf",
    filename: "Anish_Gupta_Java_Backend_Resume.pdf",
    summary:
      "Electronics and Computer Science undergraduate at Ramdeobaba University (CGPA 9.22), seeking a Java backend role. Built Spring Boot REST APIs with JWT authentication, PostgreSQL and Redis, with attention to concurrent requests and data consistency. Also integrated Google Gemini through Spring AI and deployed a backend on Render.",
    projects: [
      {
        name: "CineBook – Movie Ticket Booking System",
        stack: "Java 17 · Spring Boot 3 · PostgreSQL · Redis · Spring Security · JWT",
        url: "https://github.com/anishgupta07/CineBook-Seat-Booking-System-",
        points: [
          "Spring Boot and PostgreSQL booking backend with 8 REST endpoints and 6 tables.",
          "Row-level locking (SELECT FOR UPDATE), Redis seat-map caching (10s TTL), idempotency, and rate limiting.",
          "27 Testcontainers integration tests on real PostgreSQL 16 and Redis 7 (100-thread single-seat test: 1 booking, 99 rejections).",
        ],
      },
      {
        name: "CareerAI – AI-Powered Career Guidance Platform",
        stack: "Java · Spring Boot 3.4.5 · Spring Security · PostgreSQL · Spring AI · Kotlin",
        url: "https://github.com/anishgupta07/CareerAI-app",
        points: [
          "Layered Spring Boot REST API with 10 endpoints, HMAC-SHA256 JWT auth, and BCrypt password hashing.",
          "Apache PDFBox + Spring AI (Google Gemini) for ATS feedback and roadmaps persisted across 3 PostgreSQL tables.",
          "Connected to a Kotlin Jetpack Compose Android client using MVVM, StateFlow, Retrofit, and Dagger Hilt.",
        ],
      },
    ],
    skills: [
      { label: "Programming Languages", items: "Java, Python, Kotlin, C" },
      { label: "Backend Development", items: "Spring Boot, Spring Security, Spring Data JPA, Hibernate, REST APIs, FastAPI" },
      { label: "Databases & Caching", items: "PostgreSQL, MySQL, Redis, SQLite, MongoDB" },
      { label: "Security", items: "JWT Authentication, BCrypt, HMAC-SHA256" },
      { label: "Android & AI Integration", items: "Kotlin, Jetpack Compose, MVVM, Retrofit, Coroutines, Dagger Hilt, Spring AI" },
      { label: "Tools & Concepts", items: "Git, Docker, Postman, Swagger/OpenAPI, OOP, DSA, DBMS, Concurrency" },
    ],
  },
];
