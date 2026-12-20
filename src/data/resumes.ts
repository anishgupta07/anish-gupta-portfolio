import { notesGenDemo } from "./demos";
export type ResumeTrackId = "ai" | "backend";

export type ResumeTrack = {
  id: ResumeTrackId;
  label: string;
  role: string;
  url: string;
  filename: string;
  phone: string;
  summary: string;
  projects: {
    name: string;
    stack: string;
    url: string;
    liveUrl?: string;
    liveLabel?: string;
    points: string[];
  }[];
  skills: { label: string; items: string }[];
  achievements: string[];
};

const SHARED_ACHIEVEMENTS = [
  "Solved 500+ coding problems (400+ on LeetCode) and attended 24 contests (17 LeetCode, 7 CodeChef).",
  "Government of India Design Registration No. 499390-001 (Class 24-01), registered April 24, 2026.",
];

export const RESUME_TRACKS: ResumeTrack[] = [
  {
    id: "ai",
    label: "AI Engineer",
    role: "AI Engineer | Generative AI Developer",
    url: "/resumes/Anish_Gupta_AI_Engineer_Resume.pdf",
    filename: "Anish_Gupta_AI_Engineer_Resume.pdf",
    phone: "+91 88390 40062",
    summary:
      "I study Electronics and Computer Science at Ramdeobaba University and am looking for an AI engineering role. I built a question-answering system that checks its sources and a study tool that turns lectures into notes. I use Python, LangGraph and FastAPI to build and test these tools.",
    projects: [
      {
        name: "WayMark Adaptive RAG – Intelligent Retrieval System",
        stack: "Python · LangGraph · FastAPI · FAISS · BM25 · Tavily · LLMs",
        url: "https://github.com/anishgupta07/waymark-adaptive-rag",
        points: [
          "Adaptive QA routing across document retrieval, direct LLM response, and web search.",
          "FAISS vector search + BM25 keyword search combined with Reciprocal Rank Fusion (RRF).",
          "Query rewriting, relevance checks, answer verification, and Server-Sent Events (SSE) tracing.",
          "Recorded 94.2% context faithfulness and 91.8% answer relevancy in an initial evaluation on 4 representative test queries.",
        ],
      },
      {
        name: "NotesGen AI 2.0 – Multimodal AI Learning Platform",
        stack: "Python · FastAPI · Gemini · Groq Whisper · React · Pydantic · TF-IDF · SQLite · LangSmith",
        url: "https://github.com/anishgupta07/NotesGen_AI",
        ...notesGenDemo,
        points: [
          "3 ingestion paths (Gemini multimodal video, YouTube captions, FFmpeg/Groq Whisper) generating Pydantic-validated notes with 20 content block types and 6 subject templates.",
          "SQLite-backed jobs with chapter checkpoints, SSE progress, 5-layer cache, and 2-provider routing (Gemini/Groq) with circuit breakers.",
          "Lecture-isolated TF-IDF RAG with chapter/timestamp ranking, prompt-injection guardrails, evaluations, and LangSmith tracing.",
          "Delivered a React workspace with 4 learning modes, practice tracking, and PDF export with 0 extra LLM calls.",
        ],
      },
      {
        name: "CareerAI – AI-Powered Career Guidance Platform",
        stack: "Spring AI · Google Gemini · Spring Boot · Kotlin · Jetpack Compose",
        url: "https://github.com/anishgupta07/CareerAI-app",
        points: [
          "Integrated Google Gemini via Spring AI for career roadmap generation and ATS resume analysis.",
          "Designed prompts and JSON-cleaning logic to store validated structured outputs in PostgreSQL and display them in Kotlin Jetpack Compose via Retrofit and MVVM.",
        ],
      },
    ],
    skills: [
      { label: "Programming Languages", items: "Python, Java, Kotlin, C, TypeScript" },
      { label: "AI & Generative AI", items: "LLMs, Multimodal AI, RAG, Prompt Engineering, AI Evaluations, Guardrails, Observability" },
      { label: "Frameworks", items: "LangChain, LangGraph, FastAPI, Spring AI, React, Pydantic" },
      { label: "Retrieval & Search", items: "FAISS, BM25, TF-IDF, Hybrid Search, Reciprocal Rank Fusion (RRF)" },
      { label: "AI Integration", items: "Google Gemini, Groq, Tavily, Whisper" },
      { label: "Databases", items: "PostgreSQL, SQLite, Redis" },
      { label: "Backend & Security", items: "REST APIs, Spring Boot, SSE, JWT, bcrypt, PBKDF2, Caching, Rate Limiting" },
      { label: "Tools", items: "Docker, Git, GitHub, LangSmith, Render, FFmpeg" },
    ],
    achievements: SHARED_ACHIEVEMENTS,
  },
  {
    id: "backend",
    label: "Java Backend",
    role: "Java Backend Developer | Spring Boot",
    url: "/resumes/Anish_Gupta_Java_Backend_Resume.pdf",
    filename: "Anish_Gupta_Java_Backend_Resume.pdf",
    phone: "+91 88390 40062",
    summary:
      "I study Electronics and Computer Science at Ramdeobaba University and am looking for a Java backend role. I build Spring Boot APIs with PostgreSQL and Redis. In CineBook, I tested what happens when 100 requests compete for one seat. Only one booking went through.",
    projects: [
      {
        name: "CineBook – Movie Ticket Booking System",
        stack: "Java 17 · Spring Boot 3 · PostgreSQL · Redis · Spring Security · JWT",
        url: "https://github.com/anishgupta07/CineBook-Seat-Booking-System-",
        points: [
          "Spring Boot and PostgreSQL booking backend with 8 REST endpoints and 6 tables.",
          "Row-level locking (SELECT FOR UPDATE), Redis seat-map caching (10s TTL) cleared on every booking, idempotency, rate limiting, and JWT auth.",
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
      { label: "Databases", items: "PostgreSQL, MySQL, Redis, SQLite, MongoDB" },
      { label: "Security", items: "JWT Authentication, BCrypt, HMAC-SHA256" },
      { label: "AI Integration", items: "Spring AI, Google Gemini, LLM Integration" },
      { label: "Android Development", items: "Kotlin, Jetpack Compose, MVVM, Retrofit, Coroutines, StateFlow, Dagger Hilt" },
      { label: "Tools", items: "Git, GitHub, Docker, Postman, Swagger/OpenAPI, Render" },
      { label: "Core Concepts", items: "Object-Oriented Programming, DSA, DBMS, Database Transactions, Concurrency" },
    ],
    achievements: SHARED_ACHIEVEMENTS,
  },
];
