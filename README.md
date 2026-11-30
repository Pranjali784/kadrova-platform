Create a root `README.md` documenting your architecture, modules, and one-command Docker deployment:

```bash
cat << 'EOF' > README.md
# Kadrova — Enterprise AI People Operations Platform

Full-stack AI-powered HR Operations platform built with **Spring Boot 4.2 (Java 21)**, **Spring AI**, **React 19 + Tailwind CSS**, **MySQL 8.4**, and **PostgreSQL (Pgvector)**—fully containerized with Docker Compose and Nginx.

## Architecture & Tech Stack
* **Backend (`kadrova-api`):** Java 21, Spring Boot 4.2, Spring Security (Stateless JWT + RBAC), Spring Data JPA, Spring AI (`google-genai` + `ollama` embeddings).
* **Frontend (`kadrova-ui`):** React, Vite, Tailwind CSS, Axios, served via Nginx reverse proxy (`/api/v1` -> `kadrova-api:8080`).
* **Databases:** MySQL 8.4 (relational HR data) + PostgreSQL 16 with `pgvector` (768-dimension HNSW cosine vector index for RAG).

## Core Modules
1. **HR Policy Assistant (RAG Engine):** Location-isolated policy ingestion and anti-hallucination Q&A powered by Pgvector and Gemini.
2. **AI Resume Screening (ATS):** Automated PDF resume parsing and candidate-job fit scoring.
3. **30-60-90 Onboarding Workflows:** Role-specific onboarding milestones and compliance checklists.
4. **Performance Reviews & Calibration:** Structured appraisal tracking and employee profile management.

## Quick Start (Docker Compose)

1. **Prerequisites:** Docker Desktop and [Ollama](https://ollama.com/) running locally with `nomic-embed-text` pulled:
   ```bash
   ollama pull nomic-embed-text

```

2. **Configure Environment Variables:**
```bash
cp .env.example .env
# Add your GEMINI_API_KEY inside .env

```


3. **Build and Launch All Containers:**
```bash
docker compose up --build -d

```


4. **Access the Platform:**
* **Web UI:** `http://localhost:3000`
* **Backend API:** `http://localhost:8080`
* **Demo Accounts (Auto-seeded):**
* HR Manager: `pranjali@kadrova.ai` / `Password@123`
* Employee: `aarav@kadrova.ai` / `Password@123`
  EOF