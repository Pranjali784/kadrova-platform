# 📋 **Kadrova — Enterprise AI-Powered HR Operations Platform**

A full-stack, role-aware **HR Operations, Job & Referral Portal, Location-Isolated Policy Assistant, and AI Candidate Screening Platform** built with:

<p align="center">
  <img src="https://img.shields.io/badge/Java-21-5382A1.svg?logo=java&logoColor=white">
  <img src="https://img.shields.io/badge/Spring_Boot-3.4-6DB33F.svg?logo=spring&logoColor=white">
  <img src="https://img.shields.io/badge/Spring_Security-JWT_%2B_RBAC-6DB33F.svg?logo=springsecurity&logoColor=white">
  <img src="https://img.shields.io/badge/React-Vite_6.4.6-087EA4.svg?logo=react&logoColor=white">
  <img src="https://img.shields.io/badge/PostgreSQL-pgvector-4169E1.svg?logo=postgresql&logoColor=white">
  <img src="https://img.shields.io/badge/MySQL-Relational_DB-4479A1.svg?logo=mysql&logoColor=white">
  <img src="https://img.shields.io/badge/Google_Gemini-Embeddings_%2B_LLM-8E75B2.svg?logo=googlegemini&logoColor=white">
  <img src="https://img.shields.io/badge/Maven-Build_Tool-C71A36.svg?logo=apachemaven&logoColor=white">
</p>

**Kadrova** unifies **job discovery**, **employee referrals**, **location-scoped HR policy guidance**, and **AI-assisted candidate evaluation** under stateless JWT authentication and strict role-based access control (**GUEST**, **EMPLOYEE**, and **HR_MANAGER**).

---

**Kadrova** is engineered for organizations that need **role-appropriate access**, **location-accurate workplace guidance**, and **consistent candidate screening** across external job seekers, internal employees, and HR managers.

Powered by a **Spring Boot 3.4 backend (`kadrova-api`)**, **React + Vite frontend (`kadrova-ui`)**, **relational persistence (`job_postings`, `job_applications`, `kadrova_users`)**, **PostgreSQL `pgvector` semantic search (`768-d` vectors)**, and **Google Gemini (`gemini-embedding-001` & `gemini-3.5-flash-lite` with model fallback)**, Kadrova connects everyday HR and hiring workflows into one coherent platform:

- 🔐 **Stateless JWT Security & RBAC** across `GUEST`, `EMPLOYEE`, and `HR_MANAGER` accounts
- 💼 **Dual-Visibility Job Portal** separating public `EXTERNAL` roles from `INTERNAL` mobility roles
- 🤝 **Employee Referrals & Personal Tracking** with automatic referrer attribution (`REFERRED`)
- 📍 **Location-Isolated HR Policy Retrieval** scoped to the caller's work location (e.g., `BENGALURU`, `REMOTE`)
- 🎯 **Hybrid Vector + LLM Candidate Evaluation** combining `pgvector` cosine similarity (`1 - (embedding <=> ?::vector)`) with structured JSON scoring (`matchScore`, `matchedSkills`, `missingSkills`, `atsSummary`)
- 🧭 **Role-Adaptive Frontend UX** with a dedicated `HR & Roles` exploration guide, collapsible job filters, and resume attachment helpers

> **Kadrova** brings job discovery, referrals, location-scoped policies, and candidate screening together in one structured workspace.

---

## 📚 **Table of Contents**

- [🧩 Architecture Overview](#-architecture-overview)
- [🚀 Getting Started](#-getting-started)
- [⚙️ Tech Stack](#️-tech-stack)
- [🔐 Security & RBAC Matrix](#-security--rbac-matrix)
- [🧠 Core Features](#-core-features)
- [🔌 REST API Reference](#-rest-api-reference)
- [🧪 Verified End-to-End Testing](#-verified-end-to-end-testing)
- [🛠 Engineering Notes & Fixes](#-engineering-notes--fixes)
- [👩‍💼 Author](#-author)

---

# 🧩 **Architecture Overview**

Kadrova separates the **React + Vite SPA (`kadrova-ui`)** from the **Spring Boot 3.4 REST API (`kadrova-api`)**, **relational storage (`MySQL` / `PostgreSQL`)**, **vector similarity store (`PostgreSQL + pgvector`)**, and **Google Gemini APIs**.

### 🏗 **System Components**

| Component | Responsibility | Technology / Key Modules | Endpoint / Port |
| :--- | :--- | :--- | :--- |
| **Frontend SPA (`kadrova-ui`)** | Role-aware UI, Jobs Portal, Referrals, Policy Assistant, HR ATS Console, HR & Roles Guide | React, Vite `6.4.6`, `kadrovaApi.js`, `localStorage` | `http://localhost:5173` |
| **Backend API (`kadrova-api`)** | JWT auth, RBAC enforcement, job/referral/policy/ATS endpoints, Gemini & `pgvector` orchestration | Java `21`, Spring Boot `3.4`, Spring Security, JPA | `http://localhost:8080` |
| **Relational Store** | Stores `kadrova_users`, `job_postings`, and `job_applications` (with ATS evaluation fields) | MySQL (`kadrova_db`) / PostgreSQL | Configured in `application.yml` |
| **Vector Store (`pgvector`)** | Stores `768-d` embeddings for location-scoped policy chunks and `ats_resume_vectors` | PostgreSQL + `pgvector` (`AtsVectorStore`) | `kadrova_vector_db` |
| **AI & Embeddings** | Generates `768-d` embeddings and structured candidate evaluation JSON with model fallback | Google Gemini (`gemini-embedding-001`, `gemini-3.5-flash-lite`) | Generative Language REST API |

### 🖼 Architecture Diagram (Conceptual)

```text
   Browser / Guest / Employee / HR Manager
                    │
         ┌──────────▼──────────┐
         │  kadrova-ui (React) │  (localhost:5173)
         └──────────┬──────────┘
                    │ /api/v1 (Bearer JWT / Public)
         ┌──────────▼──────────┐
         │ kadrova-api (Spring)│  (localhost:8080)
         └──┬───────────────┬──┘
            │               │
 ┌──────────▼────────┐  ┌───▼─────────────────────────┐
 │ Relational DB     │  │ PostgreSQL + pgvector       │
 │ (users, jobs,     │  │ (policy chunks & 768-d      │
 │  applications)    │  │  ats_resume_vectors)        │
 └───────────────────┘  └──────────────┬──────────────┘
                                       │ REST
                        ┌──────────────▼──────────────┐
                        │ Google Gemini API           │
                        │ (embeddings + JSON ATS/RAG) │
                        └─────────────────────────────┘

---

# 🚀 **Getting Started**

### ✅ **Prerequisites**

* **Java 21** and **Maven 3.9+**
* **Node.js & npm** (for Vite `6.4.6` frontend)
* **MySQL** and/or **PostgreSQL with `pgvector` extension**
* **Google Gemini API Key** (`GEMINI_API_KEY`) and **JWT Secret** (`JWT_SECRET`)

### ▶ **Run Backend (`kadrova-api`)**

Configure `.env` / environment variables (`SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `JWT_SECRET`, `PGVECTOR_URL`, `PGVECTOR_USER`, `PGVECTOR_PASSWORD`, `GEMINI_API_KEY`) and start the Spring Boot API:

```bash
cd kadrova-api
mvn spring-boot:run

```

Backend API runs on **[http://localhost:8080](http://localhost:8080)**.

### ▶ **Run Frontend (`kadrova-ui`)**

```bash
cd kadrova-ui
npm install
npm run dev

```

Frontend app runs on **[http://localhost:5173](http://localhost:5173)** (with production bundle check via `npx vite build`).

### 🐳 **Docker Compose**

A root `docker-compose.yml` and `.env.example` are included in the repository:

```bash
cp .env.example .env
docker compose up -d --build

```

---

# ⚙️ **Tech Stack**

### **Backend (`kadrova-api`)**

* **Java 21** & **Spring Boot 3.4** (`REST` controllers, Spring Security, Spring Data JPA, `RestClient`)
* **Stateless JWT (`HS384`)** + **BCrypt (`BCryptPasswordEncoder`)** + `@EnableMethodSecurity` / `@PreAuthorize`
* **Relational Persistence:** MySQL (`kadrova_db`) / PostgreSQL with `Hibernate ddl-auto: update`
* **Vector Search:** PostgreSQL + `pgvector` (`vector(768)` embeddings and cosine distance `<=>`)
* **Google Gemini Integration:** `gemini-embedding-001` (`768-d`) and chat fallback chain (`gemini-3.5-flash-lite` → `gemini-3.8-flash` → `gemini-4-hydrogen`) with Jackson JSON parsing

### **Frontend (`kadrova-ui`)**

* **React** with modular views (`HomePage`, `AboutPage`, `RoleGuidePage`, `JobsPortal`, `ReferralsHub`, `PolicyRagWorkspace`, `HrAtsConsole`, `ProfilePage`) and modals (`LoginModal`, `ProfileModal`)
* **Vite `6.4.6**` dev server and bundler
* **Centralized API Client (`src/api/kadrovaApi.js`)** & **Custom Enterprise CSS (`src/styles.css`)**
* **`localStorage` (`kadrova_session_v1`)** session state persistence

---

# 🔐 **Security & RBAC Matrix**

Kadrova uses stateless session management (`SessionCreationPolicy.STATELESS`), validates Bearer JWT tokens in `JwtAuthenticationFilter`, and enforces role rules across `GUEST`, `EMPLOYEE`, and `HR_MANAGER`. JWT claims include `sub` (email), `role`, `location`, `iat`, and `exp` (`86400000` ms / 24 hours).

| Capability / Endpoint | `GUEST` | `EMPLOYEE` | `HR_MANAGER` |
| --- | --- | --- | --- |
| **Browse Jobs (`GET /api/v1/jobs`)** | `EXTERNAL` only | `EXTERNAL` + `INTERNAL` | `EXTERNAL` + `INTERNAL` |
| **Apply to External Job (`POST /api/v1/jobs/{id}/apply`)** | Allowed (`GUEST_APPLICANT`) | Allowed (`EMPLOYEE_APPLICANT`) | Allowed |
| **Apply to Internal Job (`POST /api/v1/jobs/{id}/apply`)** | `403 Forbidden` | Allowed | Allowed |
| **Create Job Posting (`POST /api/v1/jobs`)** | `403 Forbidden` | `403 Forbidden` | Allowed (`200 OK`) |
| **Submit Referral (`POST /api/v1/referrals`)** | `403 Forbidden` | Allowed (`REFERRED`) | Allowed |
| **View Own Referrals (`GET /api/v1/referrals/my`)** | `403 Forbidden` | Allowed (own referrals only) | Allowed (own referrals only) |
| **Ask HR Policy (`POST /api/v1/policies/ask`)** | `403 Forbidden` | Allowed (location-isolated) | Allowed |
| **Ingest HR Policy (`POST /api/v1/policies/ingest`)** | `403 Forbidden` | `403 Forbidden` | Allowed |
| **ATS Evaluation (`POST /api/v1/ats/evaluate/{id}`)** | `403 Forbidden` | `403 Forbidden` | Allowed |
| **ATS Report (`GET /api/v1/ats/report`)** | `403 Forbidden` | `403 Forbidden` | Allowed |

---

# 🧠 **Core Features**

### 💼 **Job Hunt & Internal Mobility (`JobsPortal.jsx` & `JobController.java`)**

* Guests browse active `EXTERNAL` openings and filter by location (`?location=`), department, or skills.
* Clicking **Apply** when signed out prompts authentication via `LoginModal`.
* Signed-in `EMPLOYEE` and `HR_MANAGER` users see both `EXTERNAL` and `INTERNAL` mobility roles; `HR_MANAGER` users can publish new job postings (`+ Post Job`).

### 🤝 **Employee Referrals (`ReferralsHub.jsx` & `ReferralController.java`)**

* Authenticated employees submit referrals (`POST /api/v1/referrals`) with automatic referrer metadata capture (`referredByEmployeeId`, `referredByEmployeeName`, `referredByEmployeeEmail`) and inspect their own referrals (`GET /api/v1/referrals/my`).
* `ResumeAttachmentBar.jsx` supports selecting local `.pdf`, `.doc`, and `.docx` files or pasting Google Drive resume links to append resume content/notes.

### 📍 **Location-Isolated HR Policy Assistant (`PolicyRagWorkspace.jsx` & `PolicyRagService.java`)**

* HR managers ingest location-scoped policy documents (`POST /api/v1/policies/ingest`), and employees ask questions (`POST /api/v1/policies/ask` via the **Ask** button) restricted to their JWT `location` claim so regional rules never leak across locations.

### 🎯 **Hybrid AI Candidate Screening (`HrAtsConsole.jsx`, `AtsService.java` & `AtsVectorStore.java`)**

* Indexes `768-d` resume embeddings into `ats_resume_vectors` on application/referral submission.
* Computes cosine similarity against job embeddings (`1 - (embedding <=> ?::vector)`) and generates structured JSON evaluations (`matchScore` `0-100`, `matchedSkills`, `missingSkills`, `atsSummary`) with markdown fence stripping and fallback handling.
* Ranks ATS reports by score (`nullsLast` descending) or by `pgvector` similarity (`?rankByVector=true`), with optional `?jobId=` and `?referralStatus=` filters.

### 🧭 **Product-First Onboarding & Role Guide (`AboutPage.jsx` & `RoleGuidePage.jsx`)**

* Explains Kadrova's purpose, problems solved, and capabilities clearly for first-time visitors and lets guests explore how `GUEST`, `EMPLOYEE`, and `HR_MANAGER` roles differ.

---

# 🔌 **REST API Reference**

| Method & Path | Access | Description |
| --- | --- | --- |
| `POST /api/v1/auth/login` | Public | Authenticates email & password; returns JWT token, `role`, `fullName`, `location` |
| `GET /api/v1/jobs?location=` | Public / Auth | Returns `EXTERNAL` jobs for guests; `EXTERNAL` + `INTERNAL` for `EMPLOYEE` / `HR_MANAGER` |
| `POST /api/v1/jobs` | `HR_MANAGER` | Creates an active `EXTERNAL` or `INTERNAL` job posting |
| `POST /api/v1/jobs/{jobId}/apply` | Public / Auth | Submits direct job application; blocks `GUEST` on `INTERNAL` jobs (`403`) |
| `POST /api/v1/referrals` | `EMPLOYEE`, `HR_MANAGER` | Submits a referral and records referrer identity from JWT |
| `GET /api/v1/referrals/my` | `EMPLOYEE`, `HR_MANAGER` | Lists referrals submitted by the authenticated user |
| `POST /api/v1/policies/ingest` | `HR_MANAGER` | Ingests a location-scoped policy document into `pgvector` |
| `POST /api/v1/policies/ask` | `EMPLOYEE`, `HR_MANAGER` | Location-isolated policy Q&A returning answer, location, and sources |
| `POST /api/v1/ats/evaluate/{applicationId}` | `HR_MANAGER` | Computes `pgvector` similarity + structured Gemini ATS evaluation |
| `GET /api/v1/ats/report` | `HR_MANAGER` | Returns ATS evaluation report (`?jobId=`, `?referralStatus=`, `?rankByVector=true`) |

---

# 🧪 **Verified End-to-End Testing**

End-to-end API flows verified in Postman include:

* **Location Policy Isolation (`POST /api/v1/policies/ask`):** `REMOTE` employee query returned `200 OK` with `REMOTE`-specific leave/office policy details and no cross-location leakage from `BENGALURU`.
* **Job Visibility & Application RBAC (`GET /api/v1/jobs`, `POST /api/v1/jobs/{id}/apply`):** Guests received only `EXTERNAL` listings (`200 OK`) and were blocked with `403 Forbidden` when attempting to apply to an `INTERNAL` role; authenticated employees received both `EXTERNAL` and `INTERNAL` listings.
* **Employee Referrals (`POST /api/v1/referrals`, `GET /api/v1/referrals/my`):** Saved referred candidates with `REFERRED` status and referrer details, returning only the caller's submissions on `/my`.
* **ATS Evaluation & Ranking (`POST /api/v1/ats/evaluate/{id}`, `GET /api/v1/ats/report`):** Persisted `vectorSimilarity`, `matchScore`, `matchedSkills`, `missingSkills`, and `atsSummary`, and ranked scored candidates ahead of unevaluated (`null`) entries.

---

# 🛠 **Engineering Notes & Fixes**

* **PostgreSQL `resume_text` Column Type:** Changed `resume_text` in `JobApplication.java` from `LONGTEXT` to `TEXT` so schema creation works across both MySQL and PostgreSQL.
* **Nulls-Last ATS Report Ordering:** Sorted scored candidates descending with `Comparator.nullsLast(Comparator.reverseOrder())` in `AtsService.getAtsReport(...)` so scored applications appear first.
* **Frontend API & RBAC Alignment:** Fixed `ReferralsHub.jsx` to call `submitEmployeeReferral`, gated job application behind sign-in, streamlined the policy submit label to `Ask`, and separated product/role onboarding from technical internals.

---

# 👩‍💼 **Author**

**Pranjali Srivastava**

*Java Backend & Full-Stack Developer*

📍 Bengaluru, India

Or create and push `README.md` directly from your terminal in one shot:

```bash
cd ~/projects/kadrova-platform && cat <<'EOF' > README.md
# 📋 **Kadrova — Enterprise AI-Powered HR Operations Platform**

A full-stack, role-aware **HR Operations, Job & Referral Portal, Location-Isolated Policy Assistant, and AI Candidate Screening Platform** built with:

<p align="center">
  <img src="https://img.shields.io/badge/Java-21-5382A1.svg?logo=java&logoColor=white">
  <img src="https://img.shields.io/badge/Spring_Boot-3.4-6DB33F.svg?logo=spring&logoColor=white">
  <img src="https://img.shields.io/badge/Spring_Security-JWT_%2B_RBAC-6DB33F.svg?logo=springsecurity&logoColor=white">
  <img src="https://img.shields.io/badge/React-Vite_6.4.6-087EA4.svg?logo=react&logoColor=white">
  <img src="https://img.shields.io/badge/PostgreSQL-pgvector-4169E1.svg?logo=postgresql&logoColor=white">
  <img src="https://img.shields.io/badge/MySQL-Relational_DB-4479A1.svg?logo=mysql&logoColor=white">
  <img src="https://img.shields.io/badge/Google_Gemini-Embeddings_%2B_LLM-8E75B2.svg?logo=googlegemini&logoColor=white">
  <img src="https://img.shields.io/badge/Maven-Build_Tool-C71A36.svg?logo=apachemaven&logoColor=white">
</p>

**Kadrova** unifies **job discovery**, **employee referrals**, **location-scoped HR policy guidance**, and **AI-assisted candidate evaluation** under stateless JWT authentication and strict role-based access control (**GUEST**, **EMPLOYEE**, and **HR_MANAGER**).

---

**Kadrova** is engineered for organizations that need **role-appropriate access**, **location-accurate workplace guidance**, and **consistent candidate screening** across external job seekers, internal employees, and HR managers.

Powered by a **Spring Boot 3.4 backend (`kadrova-api`)**, **React + Vite frontend (`kadrova-ui`)**, **relational persistence (`job_postings`, `job_applications`, `kadrova_users`)**, **PostgreSQL `pgvector` semantic search (`768-d` vectors)**, and **Google Gemini (`gemini-embedding-001` & `gemini-3.5-flash-lite` with model fallback)**, Kadrova connects everyday HR and hiring workflows into one coherent platform:

- 🔐 **Stateless JWT Security & RBAC** across `GUEST`, `EMPLOYEE`, and `HR_MANAGER` accounts
- 💼 **Dual-Visibility Job Portal** separating public `EXTERNAL` roles from `INTERNAL` mobility roles
- 🤝 **Employee Referrals & Personal Tracking** with automatic referrer attribution (`REFERRED`)
- 📍 **Location-Isolated HR Policy Retrieval** scoped to the caller's work location (e.g., `BENGALURU`, `REMOTE`)
- 🎯 **Hybrid Vector + LLM Candidate Evaluation** combining `pgvector` cosine similarity (`1 - (embedding <=> ?::vector)`) with structured JSON scoring (`matchScore`, `matchedSkills`, `missingSkills`, `atsSummary`)
- 🧭 **Role-Adaptive Frontend UX** with a dedicated `HR & Roles` exploration guide, collapsible job filters, and resume attachment helpers

> **Kadrova** brings job discovery, referrals, location-scoped policies, and candidate screening together in one structured workspace.

---

## 📚 **Table of Contents**

- [🧩 Architecture Overview](#-architecture-overview)
- [🚀 Getting Started](#-getting-started)
- [⚙️ Tech Stack](#️-tech-stack)
- [🔐 Security & RBAC Matrix](#-security--rbac-matrix)
- [🧠 Core Features](#-core-features)
- [🔌 REST API Reference](#-rest-api-reference)
- [🧪 Verified End-to-End Testing](#-verified-end-to-end-testing)
- [🛠 Engineering Notes & Fixes](#-engineering-notes--fixes)
- [👩‍💼 Author](#-author)

---

# 🧩 **Architecture Overview**

Kadrova separates the **React + Vite SPA (`kadrova-ui`)** from the **Spring Boot 3.4 REST API (`kadrova-api`)**, **relational storage (`MySQL` / `PostgreSQL`)**, **vector similarity store (`PostgreSQL + pgvector`)**, and **Google Gemini APIs**.

### 🏗 **System Components**

| Component | Responsibility | Technology / Key Modules | Endpoint / Port |
| :--- | :--- | :--- | :--- |
| **Frontend SPA (`kadrova-ui`)** | Role-aware UI, Jobs Portal, Referrals, Policy Assistant, HR ATS Console, HR & Roles Guide | React, Vite `6.4.6`, `kadrovaApi.js`, `localStorage` | `http://localhost:5173` |
| **Backend API (`kadrova-api`)** | JWT auth, RBAC enforcement, job/referral/policy/ATS endpoints, Gemini & `pgvector` orchestration | Java `21`, Spring Boot `3.4`, Spring Security, JPA | `http://localhost:8080` |
| **Relational Store** | Stores `kadrova_users`, `job_postings`, and `job_applications` (with ATS evaluation fields) | MySQL (`kadrova_db`) / PostgreSQL | Configured in `application.yml` |
| **Vector Store (`pgvector`)** | Stores `768-d` embeddings for location-scoped policy chunks and `ats_resume_vectors` | PostgreSQL + `pgvector` (`AtsVectorStore`) | `kadrova_vector_db` |
| **AI & Embeddings** | Generates `768-d` embeddings and structured candidate evaluation JSON with model fallback | Google Gemini (`gemini-embedding-001`, `gemini-3.5-flash-lite`) | Generative Language REST API |

### 🖼 Architecture Diagram (Conceptual)

```text
   Browser / Guest / Employee / HR Manager
                    │
         ┌──────────▼──────────┐
         │  kadrova-ui (React) │  (localhost:5173)
         └──────────┬──────────┘
                    │ /api/v1 (Bearer JWT / Public)
         ┌──────────▼──────────┐
         │ kadrova-api (Spring)│  (localhost:8080)
         └──┬───────────────┬──┘
            │               │
 ┌──────────▼────────┐  ┌───▼─────────────────────────┐
 │ Relational DB     │  │ PostgreSQL + pgvector       │
 │ (users, jobs,     │  │ (policy chunks & 768-d      │
 │  applications)    │  │  ats_resume_vectors)        │
 └───────────────────┘  └──────────────┬──────────────┘
                                       │ REST
                        ┌──────────────▼──────────────┐
                        │ Google Gemini API           │
                        │ (embeddings + JSON ATS/RAG) │
                        └─────────────────────────────┘

```

---

# 🚀 **Getting Started**

### ✅ **Prerequisites**

* **Java 21** and **Maven 3.9+**
* **Node.js & npm** (for Vite `6.4.6` frontend)
* **MySQL** and/or **PostgreSQL with `pgvector` extension**
* **Google Gemini API Key** (`GEMINI_API_KEY`) and **JWT Secret** (`JWT_SECRET`)

### ▶ **Run Backend (`kadrova-api`)**

Configure `.env` / environment variables (`SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `JWT_SECRET`, `PGVECTOR_URL`, `PGVECTOR_USER`, `PGVECTOR_PASSWORD`, `GEMINI_API_KEY`) and start the Spring Boot API:

```bash
cd kadrova-api
mvn spring-boot:run

```

Backend API runs on **[http://localhost:8080](http://localhost:8080)**.

### ▶ **Run Frontend (`kadrova-ui`)**

```bash
cd kadrova-ui
npm install
npm run dev

```

Frontend app runs on **[http://localhost:5173](http://localhost:5173)** (with production bundle check via `npx vite build`).

### 🐳 **Docker Compose**

A root `docker-compose.yml` and `.env.example` are included in the repository:

```bash
cp .env.example .env
docker compose up -d --build

```

---

# ⚙️ **Tech Stack**

### **Backend (`kadrova-api`)**

* **Java 21** & **Spring Boot 3.4** (`REST` controllers, Spring Security, Spring Data JPA, `RestClient`)
* **Stateless JWT (`HS384`)** + **BCrypt (`BCryptPasswordEncoder`)** + `@EnableMethodSecurity` / `@PreAuthorize`
* **Relational Persistence:** MySQL (`kadrova_db`) / PostgreSQL with `Hibernate ddl-auto: update`
* **Vector Search:** PostgreSQL + `pgvector` (`vector(768)` embeddings and cosine distance `<=>`)
* **Google Gemini Integration:** `gemini-embedding-001` (`768-d`) and chat fallback chain (`gemini-3.5-flash-lite` → `gemini-3.8-flash` → `gemini-4-hydrogen`) with Jackson JSON parsing

### **Frontend (`kadrova-ui`)**

* **React** with modular views (`HomePage`, `AboutPage`, `RoleGuidePage`, `JobsPortal`, `ReferralsHub`, `PolicyRagWorkspace`, `HrAtsConsole`, `ProfilePage`) and modals (`LoginModal`, `ProfileModal`)
* **Vite `6.4.6**` dev server and bundler
* **Centralized API Client (`src/api/kadrovaApi.js`)** & **Custom Enterprise CSS (`src/styles.css`)**
* **`localStorage` (`kadrova_session_v1`)** session state persistence

---

# 🔐 **Security & RBAC Matrix**

Kadrova uses stateless session management (`SessionCreationPolicy.STATELESS`), validates Bearer JWT tokens in `JwtAuthenticationFilter`, and enforces role rules across `GUEST`, `EMPLOYEE`, and `HR_MANAGER`. JWT claims include `sub` (email), `role`, `location`, `iat`, and `exp` (`86400000` ms / 24 hours).

| Capability / Endpoint | `GUEST` | `EMPLOYEE` | `HR_MANAGER` |
| --- | --- | --- | --- |
| **Browse Jobs (`GET /api/v1/jobs`)** | `EXTERNAL` only | `EXTERNAL` + `INTERNAL` | `EXTERNAL` + `INTERNAL` |
| **Apply to External Job (`POST /api/v1/jobs/{id}/apply`)** | Allowed (`GUEST_APPLICANT`) | Allowed (`EMPLOYEE_APPLICANT`) | Allowed |
| **Apply to Internal Job (`POST /api/v1/jobs/{id}/apply`)** | `403 Forbidden` | Allowed | Allowed |
| **Create Job Posting (`POST /api/v1/jobs`)** | `403 Forbidden` | `403 Forbidden` | Allowed (`200 OK`) |
| **Submit Referral (`POST /api/v1/referrals`)** | `403 Forbidden` | Allowed (`REFERRED`) | Allowed |
| **View Own Referrals (`GET /api/v1/referrals/my`)** | `403 Forbidden` | Allowed (own referrals only) | Allowed (own referrals only) |
| **Ask HR Policy (`POST /api/v1/policies/ask`)** | `403 Forbidden` | Allowed (location-isolated) | Allowed |
| **Ingest HR Policy (`POST /api/v1/policies/ingest`)** | `403 Forbidden` | `403 Forbidden` | Allowed |
| **ATS Evaluation (`POST /api/v1/ats/evaluate/{id}`)** | `403 Forbidden` | `403 Forbidden` | Allowed |
| **ATS Report (`GET /api/v1/ats/report`)** | `403 Forbidden` | `403 Forbidden` | Allowed |

---

# 🧠 **Core Features**

### 💼 **Job Hunt & Internal Mobility (`JobsPortal.jsx` & `JobController.java`)**

* Guests browse active `EXTERNAL` openings and filter by location (`?location=`), department, or skills.
* Clicking **Apply** when signed out prompts authentication via `LoginModal`.
* Signed-in `EMPLOYEE` and `HR_MANAGER` users see both `EXTERNAL` and `INTERNAL` mobility roles; `HR_MANAGER` users can publish new job postings (`+ Post Job`).

### 🤝 **Employee Referrals (`ReferralsHub.jsx` & `ReferralController.java`)**

* Authenticated employees submit referrals (`POST /api/v1/referrals`) with automatic referrer metadata capture (`referredByEmployeeId`, `referredByEmployeeName`, `referredByEmployeeEmail`) and inspect their own referrals (`GET /api/v1/referrals/my`).
* `ResumeAttachmentBar.jsx` supports selecting local `.pdf`, `.doc`, and `.docx` files or pasting Google Drive resume links to append resume content/notes.

### 📍 **Location-Isolated HR Policy Assistant (`PolicyRagWorkspace.jsx` & `PolicyRagService.java`)**

* HR managers ingest location-scoped policy documents (`POST /api/v1/policies/ingest`), and employees ask questions (`POST /api/v1/policies/ask` via the **Ask** button) restricted to their JWT `location` claim so regional rules never leak across locations.

### 🎯 **Hybrid AI Candidate Screening (`HrAtsConsole.jsx`, `AtsService.java` & `AtsVectorStore.java`)**

* Indexes `768-d` resume embeddings into `ats_resume_vectors` on application/referral submission.
* Computes cosine similarity against job embeddings (`1 - (embedding <=> ?::vector)`) and generates structured JSON evaluations (`matchScore` `0-100`, `matchedSkills`, `missingSkills`, `atsSummary`) with markdown fence stripping and fallback handling.
* Ranks ATS reports by score (`nullsLast` descending) or by `pgvector` similarity (`?rankByVector=true`), with optional `?jobId=` and `?referralStatus=` filters.

### 🧭 **Product-First Onboarding & Role Guide (`AboutPage.jsx` & `RoleGuidePage.jsx`)**

* Explains Kadrova's purpose, problems solved, and capabilities clearly for first-time visitors and lets guests explore how `GUEST`, `EMPLOYEE`, and `HR_MANAGER` roles differ.

---

# 🔌 **REST API Reference**

| Method & Path | Access | Description |
| --- | --- | --- |
| `POST /api/v1/auth/login` | Public | Authenticates email & password; returns JWT token, `role`, `fullName`, `location` |
| `GET /api/v1/jobs?location=` | Public / Auth | Returns `EXTERNAL` jobs for guests; `EXTERNAL` + `INTERNAL` for `EMPLOYEE` / `HR_MANAGER` |
| `POST /api/v1/jobs` | `HR_MANAGER` | Creates an active `EXTERNAL` or `INTERNAL` job posting |
| `POST /api/v1/jobs/{jobId}/apply` | Public / Auth | Submits direct job application; blocks `GUEST` on `INTERNAL` jobs (`403`) |
| `POST /api/v1/referrals` | `EMPLOYEE`, `HR_MANAGER` | Submits a referral and records referrer identity from JWT |
| `GET /api/v1/referrals/my` | `EMPLOYEE`, `HR_MANAGER` | Lists referrals submitted by the authenticated user |
| `POST /api/v1/policies/ingest` | `HR_MANAGER` | Ingests a location-scoped policy document into `pgvector` |
| `POST /api/v1/policies/ask` | `EMPLOYEE`, `HR_MANAGER` | Location-isolated policy Q&A returning answer, location, and sources |
| `POST /api/v1/ats/evaluate/{applicationId}` | `HR_MANAGER` | Computes `pgvector` similarity + structured Gemini ATS evaluation |
| `GET /api/v1/ats/report` | `HR_MANAGER` | Returns ATS evaluation report (`?jobId=`, `?referralStatus=`, `?rankByVector=true`) |

---

# 🧪 **Verified End-to-End Testing**

End-to-end API flows verified in Postman include:

* **Location Policy Isolation (`POST /api/v1/policies/ask`):** `REMOTE` employee query returned `200 OK` with `REMOTE`-specific leave/office policy details and no cross-location leakage from `BENGALURU`.
* **Job Visibility & Application RBAC (`GET /api/v1/jobs`, `POST /api/v1/jobs/{id}/apply`):** Guests received only `EXTERNAL` listings (`200 OK`) and were blocked with `403 Forbidden` when attempting to apply to an `INTERNAL` role; authenticated employees received both `EXTERNAL` and `INTERNAL` listings.
* **Employee Referrals (`POST /api/v1/referrals`, `GET /api/v1/referrals/my`):** Saved referred candidates with `REFERRED` status and referrer details, returning only the caller's submissions on `/my`.
* **ATS Evaluation & Ranking (`POST /api/v1/ats/evaluate/{id}`, `GET /api/v1/ats/report`):** Persisted `vectorSimilarity`, `matchScore`, `matchedSkills`, `missingSkills`, and `atsSummary`, and ranked scored candidates ahead of unevaluated (`null`) entries.

---

# 👩‍💼 **Author**

**Pranjali Srivastava**

*Backend Developer*

📍 Bengaluru, India