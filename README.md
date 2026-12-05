# ScamSathi

**ScamSathi** is a calm, plain-language scam-checking companion that helps people spot warning signs in suspicious messages, website links, and phone calls—and pause before replying, clicking, or sending money.

Designed for readability and ease under pressure, including older adults, first-time smartphone users, students, and job seekers.

---

## Features

- **Three clear check modes**:
  - **Check a message**: Paste SMS, WhatsApp, email, job, or payment text.
  - **Check a link**: Inspect a web address's text and domain parts without ever opening or visiting it.
  - **Describe a call or offer**: Describe what someone said on a phone or video call.
- **Instant calm triage ("Pause now")**: One-tap 3-step guide for someone currently on a stressful call.
- **Inline clue highlighting & link ownership diagram**:
  - Highlights the exact suspicious phrases inside pasted messages (`[1]`, `[2]`) linked to plain-language explanations.
  - Visually separates misleading subdomains from the **actual website owner** on links—both in **Check a link** and automatically for links embedded inside messages.
- **Approach & Hook breakdown**: Explains *how* a contact reached out (**Approach**) and *how* it tries to build trust or create panic (**Hook**).
- **Inclusive & multilingual accessibility**:
  - **English / हिन्दी (Hindi)** language toggle across UI, Demo rules (including Hindi/Hinglish phrases), and optional AI prompts.
  - **Large text (`A+`)** toggle, `>= 48px` touch targets, full keyboard navigation, and icons + borders (never color alone).
  - **Read Aloud (`speechSynthesis`)** and opt-in **Speak instead of typing (`SpeechRecognition`)** where supported by the browser.
- **Dual-path "Pause before you act" checklist**:
  - *"I haven't replied or paid yet"* calm pause steps.
  - *"I already shared info or paid"* calm recovery steps without made-up phone numbers.
- **Safe summary export**: Automatically masks obvious phone numbers, emails, UPI handles, long account/card numbers, and OTP digits before copying, saving (`.txt`), or sharing.
- **1-minute Guided Demo & Try a sample**: Fictional examples with *"Why this sample may be risky"* learning notes and a 1-click **Run 1-min demo** walkthrough.

---

## Setup & Running Locally

### Prerequisites
- **Node.js 20+** (built with zero external npm dependencies).

### Run in Demo Mode (Default)
```bash
cd scamsathi
npm start
```
Open `http://localhost:3000` in your browser.

For auto-reload during development:
```bash
npm run dev
```

### Optional: Enable Server-Side AI Analysis
By default, ScamSathi runs in transparent **Demo analysis** mode using local rules. To enable an optional server-side AI provider (never exposed to browser code):

1. Copy `.env.example` to `.env` and set either `GEMINI_API_KEY` or `OPENAI_API_KEY` (plus optional `AI_PROVIDER` and `AI_MODEL`).
2. Start the app with `npm start` (Node automatically reads `.env` if present, or pass `node --env-file=.env server.mjs`).

If the external AI service is unreachable or returns invalid output, ScamSathi automatically falls back to local Demo analysis and informs the user.

---

## Demo Mode Explanation

When no AI API key is configured, ScamSathi labels every message/call check as **Demo analysis**:
- Uses transparent, context-aware rule matching in `lib/demoAnalyzer.mjs` covering fake police/CBI/"digital arrest" threats, bank/KYC/account-blocking lures, courier fees, upfront-fee job offers, guaranteed-return investments, OTP/PIN/remote-access requests, urgency, isolation/secrecy, impersonation, and common Hindi/Hinglish scam phrases.
- Evaluates overall context rather than flagging a single word (for example, a routine security notice reminding you *never* to share your OTP is treated differently from a request asking you to send your OTP).
- Demo analysis is **not** a complete fraud detector and never claims to prove whether a message is genuine or fake.

---

## Privacy Behavior

- **No account or sign-in required.**
- **No persistence or logging**: Submitted messages, call descriptions, and URLs are processed in memory for the current request and are not saved to disk, databases, or logs by ScamSathi.
- **No third-party tracking**: No analytics scripts or external telemetry are included.
- **Safe link inspection**: Submitted links are parsed strictly as text (`lib/linkInspector.mjs`). ScamSathi never fetches, resolves, or opens any submitted URL.
- **Report masking**: The **Copy or save safe summary** view masks obvious phone numbers, emails, UPI handles, long numeric IDs/cards, and OTPs before export.

---

## Known Limitations

- **Cannot prove authenticity**: Neither Demo analysis nor AI analysis can prove that a message, caller, or website is safe or fraudulent.
- **No live URL reputation service**: Link checks inspect URL text structure only (lookalike domains, subdomains, shorteners, `@` tricks, HTTP vs. HTTPS). No external safe-browsing or domain-age database is queried unless you integrate one yourself.
- **No automatic actions**: ScamSathi will never place calls, send messages, block numbers, or file reports on a user's behalf.
- **Browser speech features depend on device support**: **Read aloud** and **Speak instead of typing** only appear when the user's browser supports Web Speech APIs.
