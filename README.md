# LucidLog — Zero-Trust AI Cognitive Journal

LucidLog is an enterprise-grade, zero-trust AI journaling web application. It combines multi-turn conversational AI with Gemini 3.6 Flash, automatic cognitive synthesis, browser-based voice transcription, and strict multi-tenant path isolation in Cloud Firestore, protected by Google Cloud Secret Manager and Firebase Authentication.

---

## Architecture Overview

```
[ Client Browser ] (Web Speech API + React 19 + Firebase Auth)
        │
        ▼ (HTTPS + Bearer JWT Token)
[ Express API Gateway ] (Zero-Trust Middleware + Token Verifier)
        │
        ├──► [ Google Cloud Secret Manager ] (Dynamic Runtime Credentials)
        │
        ├──► [ Gemini 3.6 Flash Engine ] (Fallback Ladder: 3.6 -> 3.1-lite -> latest -> 3.7)
        │
        └──► [ Cloud Firestore ] (Strict ABAC Rules: /users/{userId}/...)
```

---

## 1. Environment & Prerequisites

1. **Google Cloud SDK (`gcloud` CLI)** installed and authenticated:
   ```bash
   gcloud auth login
   gcloud config set project YOUR_PROJECT_ID
   ```

2. **Enable Required Google Cloud APIs**:
   ```bash
   gcloud services enable \
     run.googleapis.com \
     secretmanager.googleapis.com \
     firestore.googleapis.com \
     aiplatform.googleapis.com \
     cloudbuild.googleapis.com
   ```

3. **Provision Cloud Firestore** in Native Mode:
   ```bash
   gcloud firestore databases create --location=us-central1
   ```

---

## 2. Secret Management Setup (Google Cloud Secret Manager)

LucidLog adheres strictly to a **Zero-Hardcoded Secrets Policy**. Secrets are never committed to repositories or exposed to browser clients.

1. **Create and Populate the Secret**:
   ```bash
   # Create secret resource
   gcloud secrets create GEMINI_API_KEY --replication-policy="automatic"

   # Add secret payload
   echo -n "YOUR_GEMINI_API_KEY" | gcloud secrets versions add GEMINI_API_KEY --data-file=-
   ```

2. **Grant Secret Accessor IAM Role to the Cloud Run Service Account**:
   ```bash
   PROJECT_NUMBER=$(gcloud projects describe YOUR_PROJECT_ID --format="value(projectNumber)")

   gcloud secrets add-iam-policy-binding GEMINI_API_KEY \
     --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
     --role="roles/secretmanager.secretAccessor"
   ```

---

## 3. Database Security Configuration (Cloud Firestore Rules)

Deploy the owner-bound Firestore security rules ensuring strict tenant isolation under `/users/{userId}`:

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

Deploy rules using the Firebase CLI:
```bash
firebase deploy --only firestore:rules
```

---

## 4. Cloud Run Deployment Flow

Build and deploy the application container directly to Google Cloud Run:

```bash
# Build & Deploy to Cloud Run
gcloud run deploy lucidlog \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-secrets=GEMINI_API_KEY=GEMINI_API_KEY:latest \
  --set-env-vars=NODE_ENV=production,PORT=3000
```

---

## 5. Required Campaign Labeling (Verification Binding)

Apply the mandatory challenge verification label to your Cloud Run service:

```bash
gcloud run services update lucidlog \
  --update-labels=dev-tutorial=cloud-run-ai-challenge \
  --region=us-central1
```

---

## 6. Functional Verification & Testing Walkthrough

| Step | Feature | Action / Verification |
| :--- | :--- | :--- |
| **1** | **Landing Page** | Navigate to root URL. Verify high-contrast Zero-Trust hero, interactive architecture diagram, and feature cards. |
| **2** | **Constitution & Threat Model** | Click "Constitution" and "Threat Model" buttons in Navbar to inspect 4 tenets and 5-zone threat mitigation matrix. |
| **3** | **Google Sign-In** | Click "Sign In with Google" (or "Enter Sandbox Demo Mode" for instant inspection). Verify session establishes under tenant UID. |
| **4** | **Token Verification** | Click "Verify Bearer JWT" on Dashboard. Confirm cryptographic token header inspection drawer opens. |
| **5** | **Proactive Prompts** | Click any proactive starter prompt (e.g. #Reflection, #Strategy) to auto-populate input buffer. |
| **6** | **Voice-to-Text Audio** | Click the Microphone icon. Speak into device and confirm Web Speech API transcribes words in real-time. |
| **7** | **Right to be Forgotten** | Click "Right to be Forgotten", type `PERMANENT WIPE`, and verify cascading atomic cleanup. |

---

## 7. Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build production bundle
npm run build

# Start production server
npm start
```
