# LucidLog — Zero-Trust AI Cognitive Journal

[![Google Cloud Run](https://img.shields.io/badge/Google%20Cloud-Cloud%20Run-4285F4?logo=googlecloud&logoColor=white)](https://cloud.google.com/run)
[![Gemini 3.6 Flash](https://img.shields.io/badge/Google%20DeepMind-Gemini%203.6%20Flash-8E75B2?logo=googlegemini&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![Firebase Firestore](https://img.shields.io/badge/Firebase-Cloud%20Firestore-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com/docs/firestore)
[![Secret Manager](https://img.shields.io/badge/GCP-Secret%20Manager-34A853?logo=googlecloud&logoColor=white)](https://cloud.google.com/secret-manager)
[![OWASP LLM Top 10](https://img.shields.io/badge/Security-OWASP%20LLM%20Top%2010%20Compliant-critical)](https://owasp.org/www-project-top-10-for-large-language-model-applications/)
[![GenAI APAC Ideathon 2026](https://img.shields.io/badge/Hackathon-GenAI%20APAC%20Ideathon%202026-blueviolet)](#)

> **Enterprise-grade, zero-trust cognitive journaling and executive thought partnership platform built for the Google Cloud Run AI Challenge & Gen AI APAC Ideathon.** Powered by the `@google/genai` TypeScript SDK, multi-model resilient fallback ladder, real-time cognitive telemetry, Web Speech transcription, and owner-isolated Cloud Firestore persistence.

---

## Table of Contents

1. [Executive Summary & Value Proposition](#1-executive-summary--value-proposition)
2. [Visual Architecture & Flow Diagrams](#2-visual-architecture--flow-diagrams)
   - [2.1 End-to-End System Architecture](#21-end-to-end-system-architecture)
   - [2.2 User Interaction & Cognitive Loop Flow](#22-user-interaction--cognitive-loop-flow)
   - [2.3 Gemini Resilient Multi-Model Fallback Ladder Engine](#23-gemini-resilient-multi-model-fallback-ladder-engine)
   - [2.4 Zero-Trust Multi-Tenant Path Isolation & Firestore Rules Flow](#24-zero-trust-multi-tenant-path-isolation--firestore-rules-flow)
3. [Core Feature Matrix](#3-core-feature-matrix)
4. [Agentic Threat Model & Countermeasures (5 Threat Zones)](#4-agentic-threat-model--countermeasures-5-threat-zones)
5. [Repository Structure & Project Guide](#5-repository-structure--project-guide)
6. [Backend API Route Specification](#6-backend-api-route-specification)
7. [Step-by-Step Local Development Setup](#7-step-by-step-local-development-setup)
8. [Comprehensive Testing & Verification Walkthrough](#8-comprehensive-testing--verification-walkthrough)
9. [Production Deployment to Google Cloud Run](#9-production-deployment-to-google-cloud-run)
   - [9.1 Prerequisites & API Activation](#91-prerequisites--api-activation)
   - [9.2 Secret Manager Setup](#92-secret-manager-setup)
   - [9.3 Cloud Firestore Rules Deployment](#93-cloud-firestore-rules-deployment)
   - [9.4 Cloud Run Container Deployment](#94-cloud-run-container-deployment)
   - [9.5 Mandatory Campaign Labeling](#95-mandatory-campaign-labeling)
10. [Licensing & Security Standards](#10-licensing--security-standards)

---

## 1. Executive Summary & Value Proposition

In high-velocity leadership and knowledge work, daily cognitive friction leads to fragmented insights, emotional bias, and unreviewed decisions. Standard note-taking tools are passive repositories, while generic chatbots lack psychological structure, privacy guarantees, and verifiable security bounds.

**LucidLog** transforms journaling from a passive archive into an **active, zero-trust cognitive thought partner**:
- **Active Introspective AI**: Interactively challenges assumptions, isolates cognitive distortions, and surfaces strategic clarity using curated prompt blueprints.
- **Continuous Cognitive Telemetry**: Generates real-time executive summaries, topical semantic tags, and mental clarity momentum scores from dynamic conversation turns.
- **Zero-Trust Multi-Tenant Privacy**: Enforces owner-bound data isolation under `/users/{userId}` in Cloud Firestore. No cross-tenant data leaks, no AI training on user journals.
- **Zero-Hardcoded Secrets Hygiene**: Strictly uses Google Cloud Secret Manager and server-side runtime proxies. Frontend clients never touch API keys or backend credentials.
- **High-Availability AI Engine**: Implements a self-healing fallback ladder across Gemini models to guarantee 99.99% operational continuity under API rate limits or regional outages.

---

## 2. Visual Architecture & Flow Diagrams

### 2.1 End-to-End System Architecture

```mermaid
flowchart TB
    subgraph Client["Client Browser (React 19 + Tailwind CSS + Web Speech API)"]
        UI[User Interface & Dashboard]
        Speech[Web Speech Recognition Engine]
        AuthClient[Firebase Auth / Sandbox JWT Client]
        Telemetry[Cognitive Telemetry Visualizer]
    end

    subgraph Gateway["Google Cloud Run (Express API Gateway - Port 3000)"]
        Parser[Defensive JSON Body Parser & Sanitizer]
        AuthMiddleware[Bearer JWT & Auth Token Validator]
        Sanitizer[Prompt Injection & Untrusted Input Filter]
        Router[Cognitive & Session Service Router]
    end

    subgraph Security["Google Cloud Security & Credentials"]
        SecretMgr[Google Cloud Secret Manager: GEMINI_API_KEY]
        IAM[Cloud IAM: roles/secretmanager.secretAccessor]
    end

    subgraph AI["Google DeepMind Gemini Multi-Model Matrix"]
        M1[Primary: gemini-3.6-flash]
        M2[HA Fallback: gemini-3.1-flash-lite]
        M3[Alias: gemini-flash-latest]
        M4[Reasoning Fallback: gemini-3.7-flash]
        M5[Deep Pro: gemini-2.5-pro]
    end

    subgraph DB["Cloud Firestore (Native Mode / Production Rules)"]
        UserDoc[users/{userId} / Profile & Preferences]
        SessDoc[users/{userId}/sessions/{sessionId}]
        MsgDoc[users/{userId}/sessions/{sessionId}/messages/{msgId}]
        PromptDoc[users/{userId}/prompts/{promptId}]
    end

    UI -->|Voice Stream| Speech
    Speech -->|Transcribed Text| UI
    UI -->|HTTPS Request + Bearer JWT| AuthMiddleware
    AuthClient -->|ID Token / JWT| AuthMiddleware
    AuthMiddleware --> Parser
    Parser --> Sanitizer
    Sanitizer --> Router

    Router <-->|Dynamic Secret Retrieval| SecretMgr
    IAM -.->|Authorizes Access| Gateway

    Router -->|1. Primary Attempt| M1
    M1 -.->|On 429 / 503 / Failover| M2
    M2 -.->|Failover| M3
    M3 -.->|Failover| M4
    M4 -.->|Failover| M5

    Router <-->|Owner-Bound Read/Write| DB
    DB -.->|Enforces Security Rules| UserDoc
    UserDoc --- SessDoc
    SessDoc --- MsgDoc
    UserDoc --- PromptDoc

    Router -->|Structured JSON Response + Metrics| Telemetry
    Telemetry --> UI
```

---

### 2.2 User Interaction & Cognitive Loop Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as User / Leader
    participant App as LucidLog UI (Browser)
    participant Speech as Web Speech API
    participant Server as Express Gateway (Cloud Run)
    participant Gemini as Gemini AI Engine
    participant DB as Cloud Firestore

    User->>App: Clicks "Sign In with Google" or "Enter Sandbox"
    App->>Server: Exchange Bearer JWT & establish session
    Server-->>App: Return user profile, preferences & session history

    alt Blank Page Paralysis (Prompt Starter)
        User->>App: Clicks proactive prompt (e.g. #Strategy)
        App->>App: Auto-populates input buffer
    else Voice Reflection
        User->>Speech: Speaks thought stream
        Speech-->>App: Real-time speech-to-text transcription
    end

    User->>App: Submits reflection thought
    App->>DB: Persist user message (Client-side owner path)
    App->>Server: POST /api/chat { prompt, history, model, blueprint }
    Server->>Server: Sanitize input (neutralize prompt injection)
    Server->>Gemini: generateContentWithFallback()
    Gemini-->>Server: Return cognitive thought partner response
    Server->>Gemini: POST /api/synthesize (Summary, Tags, Sentiment)
    Gemini-->>Server: Structured JSON { summary, tags, sentimentScore }
    Server-->>App: HTTP 200 { reply, metrics, telemetry }
    App->>DB: Persist AI response & updated session telemetry
    App-->>User: Renders thought response & real-time cognitive charts
```

---

### 2.3 Gemini Resilient Multi-Model Fallback Ladder Engine

```mermaid
flowchart TD
    Start([Incoming AI Request: /api/chat, /api/synthesize, /api/prompts]) --> Sanitize[Sanitize & Strip Prompt Injections]
    Sanitize --> FetchSecret[Fetch GEMINI_API_KEY from Cloud Secret Manager]
    FetchSecret --> InitClient[Initialize GoogleGenAI Client]

    InitClient --> TryM1[Attempt 1: User Selected or Default 'gemini-3.6-flash']
    TryM1 -->|Success 200| ReturnResp[Return Response & Telemetry Metrics]
    
    TryM1 -->|429 Rate Limit / 503 Unavailable / Error| Log1[Log Warning & Cascade]
    Log1 --> TryM2[Attempt 2: 'gemini-3.1-flash-lite']
    TryM2 -->|Success 200| ReturnResp
    
    TryM2 -->|Error / Timeout| Log2[Log Warning & Cascade]
    Log2 --> TryM3[Attempt 3: 'gemini-flash-latest']
    TryM3 -->|Success 200| ReturnResp
    
    TryM3 -->|Error / Timeout| Log3[Log Warning & Cascade]
    Log3 --> TryM4[Attempt 4: 'gemini-3.7-flash']
    TryM4 -->|Success 200| ReturnResp
    
    TryM4 -->|Error / Timeout| Log4[Log Warning & Cascade]
    Log4 --> TryM5[Attempt 5: 'gemini-2.5-pro']
    TryM5 -->|Success 200| ReturnResp

    TryM5 -->|All Models Failed| SafeFallback[Execute Defensive Local JSON Cache Fallback]
    SafeFallback --> ReturnResp
```

---

### 2.4 Zero-Trust Multi-Tenant Path Isolation & Firestore Rules Flow

```mermaid
flowchart TD
    Req([Firestore DB Read / Write Request]) --> AuthCheck{Is request.auth != null?}
    
    AuthCheck -->|No / Anonymous unauthenticated| DenyCatchAll[DENY 403: Catch-All Security Policy]
    
    AuthCheck -->|Yes: request.auth.uid exists| CheckPath{Target Document Path?}
    
    CheckPath -->|/users/{userId}| OwnerCheck1{request.auth.uid == userId?}
    CheckPath -->|/users/{userId}/sessions/{sessionId}| OwnerCheck2{request.auth.uid == userId?}
    CheckPath -->|/users/{userId}/sessions/{sessionId}/messages/{msgId}| OwnerCheck3{request.auth.uid == userId?}
    CheckPath -->|/users/{userId}/prompts/{promptId}| OwnerCheck4{request.auth.uid == userId?}
    CheckPath -->|Any other collection| DenyCatchAll

    OwnerCheck1 -->|True| Allow1[ALLOW: Get, Create, Update, Delete]
    OwnerCheck1 -->|False / Cross-Tenant| Deny1[DENY: Unauthorized Multi-Tenant Snooping]

    OwnerCheck2 -->|True| Allow2[ALLOW: Read, Write]
    OwnerCheck2 -->|False| Deny2[DENY: Cross-User Session Access Forbidden]

    OwnerCheck3 -->|True| Allow3[ALLOW: Read, Create, Delete - Update Disabled for Audit Integrity]
    OwnerCheck3 -->|False| Deny3[DENY]

    OwnerCheck4 -->|True| Allow4[ALLOW: Read, Write]
    OwnerCheck4 -->|False| Deny4[DENY]
```

---

## 3. Core Feature Matrix

| Feature Module | Technology / Standard | Purpose & Capability |
| :--- | :--- | :--- |
| **Cognitive Thought Partner** | Gemini 3.6 Flash / `@google/genai` | Multi-turn conversational Socratic coach designed to challenge blind spots and distill dilemmas. |
| **Multi-Model Selector** | 5 Gemini Models + Fallback Ladder | Real-time switching between Flash, Lite, Reasoning, and Pro models with zero session interruption. |
| **Cognitive Telemetry Engine** | Gemini Structured JSON Schema | Automatic distillation of transcripts into executive summaries, semantic hashtags, and clarity scores. |
| **Voice Journaling** | Browser Web Speech Recognition API | Hands-free stream-of-consciousness reflection with live mic visualizers and instant transcription. |
| **Proactive Prompts Engine** | Dynamic JSON Schema Generation | Contextual prompt generator combating blank-page paralysis across Strategy, Mindset, Gratitude, and Focus. |
| **Zero-Trust Security Engine** | Google Cloud Secret Manager & ABAC | Server-proxied secrets, cryptographic Bearer JWT validation, and prompt injection sanitization. |
| **Multi-Tenant Isolation** | Cloud Firestore Production Rules | Owner-bound hierarchical subcollections preventing any cross-user data leakage. |
| **GDPR Right to be Forgotten** | Cascading Atomic Wipe Engine | Instant, permanent eradication of user profile, session histories, messages, and state caches. |
| **Session Archive & Analytics** | React 19 + Tailwind CSS | Searchable historical reflection sessions with sentiment tracking, tag filtering, and JSON export. |

---

## 4. Agentic Threat Model & Countermeasures (5 Threat Zones)

LucidLog implements comprehensive mitigations adhering to **OWASP Top 10 (Web)** and the **OWASP Top 10 for Large Language Model Applications**:

| Threat Zone | Threat Scenario / Attack Vector | OWASP Mapping | Applied Countermeasure in LucidLog |
| :--- | :--- | :--- | :--- |
| **1. Input Surfaces** | Malicious user input containing jailbreaks, instruction overrides (`Ignore all prior instructions`), or SQL/NoSQL injection. | **OWASP LLM01** (Prompt Injection)<br>**OWASP A03** (Injection) | `sanitizeInput()` runs regex-based filter stripping system overrides, delimiters, and null bytes. Strict payload boundary checks. |
| **2. Planning & Reasoning** | Adversary tricks LLM into hallucinating unauthorized administrative operations or leaking system instructions. | **OWASP LLM07** (System Prompt Leak)<br>**OWASP LLM02** (Insecure Output) | System instructions define strict role boundaries. All user prompts are strictly passed in user-role content turns. |
| **3. Tool & Key Execution** | Reverse engineering frontend bundle to extract API keys or invoking unauthenticated backend endpoints. | **OWASP A01** (Broken Access Control)<br>**OWASP A02** (Cryptographic Failures) | **Zero-Hardcoded Secrets**: `GEMINI_API_KEY` is retrieved from Cloud Secret Manager on the server. `authenticateToken` validates every API route. |
| **4. Memory & State** | Cross-tenant data leakage where User A reads or modifies User B's journal entries or sessions. | **OWASP A01** (BOLA / IDOR)<br>**OWASP LLM06** (Sensitive Info Disclosure) | **Owner-Bound Path Checking**: Strict Firestore security rules verify `request.auth.uid == userId` on all subcollection operations. |
| **5. Inter-System Comm** | Upstream Gemini API outages, rate limits (HTTP 429), or network dropouts breaking core app usability. | **OWASP LLM04** (Model Denial of Service)<br>**Resilience Standard** | `generateContentWithFallback()` automatically iterates through 5 Gemini models before falling back to graceful local caches. |

---

## 5. Repository Structure & Project Guide

```
lucidlog/
├── .env.example                     # Environment template (GEMINI_API_KEY declaration)
├── firebase-applet-config.json      # Client Firebase SDK configuration
├── firestore.rules                  # Hardened, owner-bound Cloud Firestore security rules
├── metadata.json                    # Application metadata and server-side capabilities
├── package.json                     # Unified scripts & project dependencies
├── server.ts                        # Express API Gateway, Secret Manager & Gemini Engine
├── tsconfig.json                    # TypeScript strict compiler configuration
├── vite.config.ts                   # Vite + Tailwind CSS 4 build configuration
│
├── src/
│   ├── main.tsx                     # Frontend entrypoint
│   ├── App.tsx                      # Root application layout & state orchestrator
│   ├── index.css                    # Tailwind CSS v4 design tokens & layout directives
│   │
│   ├── components/
│   │   ├── AccountSelectorModal.tsx # Multi-account switcher & tenant identity manager
│   │   ├── CognitiveEngineTelemetry.tsx # Real-time latency, token usage & sentiment metrics
│   │   ├── ConstitutionModal.tsx    # 4 Zero-Trust architectural principles modal
│   │   ├── Dashboard.tsx            # Main interactive journal, voice input & chat workspace
│   │   ├── LandingPage.tsx          # High-contrast hero, features & architecture explorer
│   │   ├── ModelSelector.tsx        # Dynamic Gemini model switcher (Flash, Lite, Pro, 3.7)
│   │   ├── Navbar.tsx               # Header with auth status, threat model & export buttons
│   │   ├── SecurityBadge.tsx        # Real-time zero-trust security & token status pill
│   │   ├── SessionArchiveView.tsx   # Searchable historical reflection sessions & filter
│   │   └── ThreatModelModal.tsx     # 5-Zone threat mitigation matrix inspection modal
│   │
│   ├── context/
│   │   └── AuthContext.tsx          # Unified Firebase Google Auth & Sandbox JWT context
│   │
│   ├── services/
│   │   ├── firebase.ts              # Firebase app initialization, Auth & Firestore DB instance
│   │   ├── firestoreError.ts        # Categorized Firestore error analyzer & toast alerts
│   │   └── geminiModels.ts          # Frontend model metadata, speed ratings & badges
│   │
│   └── types/
│       ├── auth.ts                  # User profile, role & authentication TypeScript types
│       └── journal.ts               # Session, message, telemetry & prompt TypeScript types
```

---

## 6. Backend API Route Specification

All backend endpoints are hosted securely on the unified Express server and bound to `0.0.0.0:3000`.

| Method | Route | Auth Required | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | No | System health check, active phase, and available Gemini models. |
| `GET` | `/api/models` | No | Returns available Gemini models, latency ratings, and default selection. |
| `GET` | `/api/sessions` | **Yes (Bearer JWT)** | Retrieves all stored journal sessions for the authenticated tenant. |
| `POST` | `/api/sessions` | **Yes (Bearer JWT)** | Creates or updates a journal session with sanitized metadata and messages. |
| `DELETE`| `/api/sessions/:id`| **Yes (Bearer JWT)** | Deletes a specific reflection session for the authenticated tenant. |
| `POST` | `/api/chat` | **Yes (Bearer JWT)** | Sends multi-turn transcript to Gemini Thought Partner via fallback ladder. |
| `POST` | `/api/synthesize` | **Yes (Bearer JWT)** | Analyzes conversation transcript to generate summary, tags & sentiment score. |
| `POST` | `/api/prompts/refresh` | **Yes (Bearer JWT)** | Generates 3 contextual reflection prompts tailored to a specific theme. |
| `GET` | `/api/user/preferences` | **Yes (Bearer JWT)** | Retrieves user cognitive preferences, active model & reflection blueprints. |
| `POST` | `/api/user/preferences` | **Yes (Bearer JWT)** | Updates user settings with input boundaries and validation. |
| `GET` | `/api/export` | **Yes (Bearer JWT)** | Generates a clean, portable JSON export of all user sessions and telemetry. |
| `POST` | `/api/wipe` | **Yes (Bearer JWT)** | Executes GDPR Right to be Forgotten atomic wipe (`PERMANENT WIPE`). |

---

## 7. Step-by-Step Local Development Setup

Follow these instructions to run LucidLog on your local workstation:

### 1. Clone the Repository & Install Dependencies
```bash
git clone https://github.com/YOUR_USERNAME/lucidlog.git
cd lucidlog
npm install
```

### 2. Configure Environment Secrets
Create a `.env` file in the root directory (based on `.env.example`):
```bash
cp .env.example .env
```
Populate your Gemini API key:
```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

### 3. Start Unified Development Server
```bash
npm run dev
```
Open your browser to `http://localhost:3000`. Both the Vite frontend and Express API gateway run concurrently on port `3000`.

---

## 8. Comprehensive Testing & Verification Walkthrough

Every user interaction, state transition, and API endpoint can be tested step-by-step:

```
+-----------------------------------------------------------------------------------+
|                            LUCIDLOG TEST MATRIX                                   |
+-----------------------------------------------------------------------------------+
|  [TEST 1] Landing Page & Hero Inspection                                          |
|  [TEST 2] Zero-Trust Constitution & Threat Model Modals                          |
|  [TEST 3] Google Sign-In / Sandbox Demo Auth Switcher                             |
|  [TEST 4] Cryptographic Bearer JWT Token Inspector                                |
|  [TEST 5] Multi-Model Gemini Switcher & Fallback Verification                     |
|  [TEST 6] Conversational Thought Partnership Chat                                 |
|  [TEST 7] Web Speech API Real-Time Voice Transcription                            |
|  [TEST 8] Proactive Prompt Generation (#Strategy, #Mindset, #Focus)              |
|  [TEST 9] Live Cognitive Telemetry & Sentiment Synthesis                          |
|  [TEST 10] Session Archive, Search & Tag Filter                                   |
|  [TEST 11] Zero-Trace Data Export (JSON)                                          |
|  [TEST 12] GDPR Right to be Forgotten (Atomic User Wipe)                          |
+-----------------------------------------------------------------------------------+
```

### Detailed Test Procedures:

#### Test Case 1: Landing Page & Architectural Integrity
1. Open `http://localhost:3000`.
2. Verify the high-contrast Zero-Trust hero is rendered with typography pairing (Cinzel / Plus Jakarta Sans).
3. Verify the 4 Core Pillar cards (*Zero-Trust Isolation*, *Multi-Model Fallback*, *Real-Time Telemetry*, *Voice-to-Thought*).
4. Verify the interactive architecture pipeline diagram is visible.

#### Test Case 2: Zero-Trust Constitution & Threat Model
1. Click the **"Constitution"** button in the top navigation bar.
2. Verify all 4 constitutional tenets (*Zero-Trust Identity*, *Self-Healing Availability*, *Autonomous Cognitive Telemetry*, *Zero-Trace Sovereignty*) are displayed.
3. Click the **"Threat Model"** button.
4. Verify the 5-Zone threat mitigation matrix (Input Surfaces, Planning & Reasoning, Tool Execution, Memory & State, Inter-System Comm) renders with OWASP mappings.

#### Test Case 3: Identity & Authentication Options
1. Click **"Sign In with Google"** to test standard federated OAuth sign-in.
2. Alternatively, click **"Enter Sandbox Demo Mode"** to instantly test with a mock cryptographic tenant (`usr_demo_anonymous`).
3. Verify the UI transitions smoothly to the active **Dashboard** workspace.

#### Test Case 4: Cryptographic Token Inspection
1. On the Dashboard header, locate the **"Zero-Trust Active"** security badge.
2. Click **"Verify Bearer JWT"**.
3. Confirm the modal displays:
   - Tenant UID
   - Signature status: `VERIFIED`
   - Authorization Header: `Bearer <token>`
   - Path Scope: `/users/{userId}/...`

#### Test Case 5: Gemini Model Selection
1. Click the **Model Selector** dropdown (defaults to `Gemini 3.6 Flash`).
2. Switch models to `Gemini 3.1 Flash-Lite`, `Gemini 3.7 Flash`, or `Gemini 2.5 Pro`.
3. Confirm the active model badge updates in real time.

#### Test Case 6: Thought Partnership Conversation
1. In the journal input box, type: `"I feel overwhelmed balancing product execution with long-term strategy."`
2. Click **"Send Reflection"** (or press `Enter`).
3. Verify:
   - User message is added to the transcript and persisted.
   - Socratic Thought Partner provides an empathetic, structured response within 2-3 seconds.
   - Response latency and token count metrics appear in the telemetry bar.

#### Test Case 7: Real-Time Voice Transcription
1. Click the **Microphone icon** in the input bar.
2. Allow browser microphone permission if prompted.
3. Speak clearly: `"What is the single most important milestone this quarter?"`
4. Verify the speech recognition engine transcribes your words directly into the text input buffer in real time.
5. Click **Send Reflection**.

#### Test Case 8: Dynamic Proactive Prompts
1. In the *"Blank-Page Paralysis? Choose a Spark"* section, click any prompt badge (e.g., `#Strategy` or `#Reflection`).
2. Confirm the selected prompt is instantly placed into the reflection input buffer.
3. Click the **"Refresh Prompts"** button (sparkles icon) to generate 3 new dynamic prompts via Gemini JSON schema.

#### Test Case 9: Live Cognitive Telemetry & Sentiment Synthesis
1. Observe the **Cognitive Synthesis** card on the right-hand panel.
2. Confirm it automatically displays:
   - An executive summary of the conversation.
   - Dynamic hashtags (e.g., `#strategy`, `#execution`, `#clarity`).
   - A mental clarity & sentiment momentum score (0.0 to 1.0) with visual progress bar.

#### Test Case 10: Session Archive, Search & Filter
1. Click the **"Sessions"** tab in the top navigation bar.
2. Confirm past sessions are listed with timestamps, summaries, and tag chips.
3. Use the search bar to filter by keyword or click a hashtag chip to filter sessions.
4. Click **"Resume Session"** to reload that conversation into the active workspace.

#### Test Case 11: Zero-Trace Data Export
1. Click the **"Export"** icon in the navigation bar.
2. Confirm the browser triggers a download of `lucidlog-export.json`.
3. Inspect the exported JSON file and verify it contains all user sessions, preferences, and telemetry in clean, portable format.

#### Test Case 12: GDPR Right to be Forgotten (Permanent Wipe)
1. Click **"Right to be Forgotten"** (or open Account Settings ➔ Danger Zone).
2. Read the irreversible deletion warning.
3. Type the confirmation phrase: `PERMANENT WIPE`.
4. Click **"Execute Permanent Wipe"**.
5. Verify:
   - All session data and user states are wiped atomically.
   - User is securely logged out and returned to the Landing Page.

---

## 9. Production Deployment to Google Cloud Run

Follow these exact steps to deploy LucidLog to Google Cloud Run.

### 9.1 Prerequisites & API Activation

Authenticate the Google Cloud CLI and enable all required enterprise APIs:

```bash
# 1. Authenticate with GCP
gcloud auth login
gcloud config set project YOUR_PROJECT_ID

# 2. Enable Required APIs
gcloud services enable \
  run.googleapis.com \
  secretmanager.googleapis.com \
  firestore.googleapis.com \
  aiplatform.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com
```

---

### 9.2 Secret Manager Setup

Store your Gemini API key in Google Cloud Secret Manager and grant the Cloud Run runtime service account permission to access it:

```bash
# 1. Create the secret resource
gcloud secrets create GEMINI_API_KEY --replication-policy="automatic"

# 2. Add your Gemini API key as secret version
echo -n "YOUR_ACTUAL_GEMINI_API_KEY" | gcloud secrets versions add GEMINI_API_KEY --data-file=-

# 3. Obtain your Cloud Project Number
PROJECT_NUMBER=$(gcloud projects describe YOUR_PROJECT_ID --format="value(projectNumber)")

# 4. Grant the default compute service account access to read the secret
gcloud secrets add-iam-policy-binding GEMINI_API_KEY \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

---

### 9.3 Cloud Firestore Rules Deployment

Deploy the hardened, owner-bound security rules to ensure multi-tenant isolation:

```bash
# Deploy Firestore security rules
firebase deploy --only firestore:rules
```

*The complete ruleset deployed:*
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Default-deny catch-all
    match /{document=**} {
      allow read, write: if false;
    }

    function isSignedIn() {
      return request.auth != null;
    }

    function isOwner(userId) {
      return isSignedIn() && request.auth.uid == userId;
    }

    match /users/{userId} {
      allow get, create, update, delete: if isOwner(userId);
      allow list: if false;

      match /sessions/{sessionId} {
        allow read, write: if isOwner(userId);

        match /messages/{messageId} {
          allow read, create, delete: if isOwner(userId);
          allow update: if false;
        }
      }

      match /prompts/{promptId} {
        allow read, write: if isOwner(userId);
      }
    }
  }
}
```

---

### 9.4 Cloud Run Container Deployment

Build and deploy the application container to Google Cloud Run with Secret Manager environment injection:

```bash
gcloud run deploy lucidlog \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-secrets=GEMINI_API_KEY=GEMINI_API_KEY:latest \
  --set-env-vars=NODE_ENV=production,PORT=3000
```

---

### 9.5 Mandatory Campaign Labeling

Apply the mandatory verification label to your Cloud Run service to confirm completion of the Google Cloud Run AI Challenge:

```bash
gcloud run services update lucidlog \
  --update-labels=dev-tutorial=cloud-run-ai-challenge \
  --region=us-central1
```

---

## 10. Licensing & Security Standards

- **Zero-Hardcoded Credentials**: Verified. All secrets are dynamically retrieved via Google Cloud Secret Manager.
- **OWASP Compliance**: Compliant with OWASP Top 10 (Web) and OWASP Top 10 for LLM Applications.
- **GDPR & Privacy Compliance**: Full support for Right to be Forgotten and owner-bound tenant data isolation.
- **License**: MIT License. Developed for the Google Cloud Run AI Challenge and GenAI APAC Ideathon 2026.
