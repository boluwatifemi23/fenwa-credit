# Fenwa Credit · AI operations agent (demo)

A fictional Lagos lender for traders and small businesses. Website, WhatsApp and email land in one inbox.
**Ada**, the AI agent, reads each message, pulls out the details, lists missing documents and drafts the reply.
Safe replies go out at once; anything about money waits for a loan officer; complaints and risk go to the manager.
A **Make** scenario writes every website application into **Zoho CRM** as a Contact and Deal, and keeps the Deal stage in step.

Built by Aguedu Uchechukwu Gloria. All names, numbers and businesses are fictional.

## Stack
Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Motion · Drizzle ORM + Turso (libSQL) · Zod
Gemini API (Claude optional) · Make · Zoho CRM · Vercel · later: WhatsApp Cloud API, Resend

## Run it on your laptop (Windows cmd)
```
cd /d C:\Users\Hello
tar -xf "%USERPROFILE%\Downloads\fenwa-credit-stage4.zip" -C .
cd fenwa-credit
npm install
copy .env.example .env.local
npm run db:setup
npm run dev
```
Open http://localhost:3000 (site) and http://localhost:3000/console (ops console).
`npm run db:setup` resets the demo data any time.

## Build stages
| Stage | What ships | Status |
|---|---|---|
| 1 Foundation | Website, calculator, application form, database, console: inbox, conversation, applications, settings | ✅ Done |
| 2 Agent core | runAgent, policy engine, sensitive-data hiding, Try Ada playground, test set, agent log | ✅ Done |
| 3 Knowledge (RAG) | Policy documents, retrieval with Gemini embeddings (keyword fallback), grounded answers with sources, knowledge base page | ✅ Done |
| 4 Zoho and Make | Make scenario: application → Zoho Contact + Deal, stage changes → Deal stage; outbox with retries; Integrations page and sync log | ✅ Done |
| 5 Channels | WhatsApp webhook, email | Next |
| 6 People in the loop | Approvals, escalations, chasers, metrics, editable settings | Planned |
| 7 Polish and launch | Tour, nightly reset, case study page | Planned |

## Stage 1 notes
- **Sensitive data:** BVNs, card numbers, PINs and OTPs are hidden before anything is saved (`src/lib/redact.ts`). Phone numbers are left alone.
- **Same person, one record:** a new application matches an existing contact by phone or email.
- **Officers in turn:** each new application goes to the loan officer assigned longest ago.
- **Demo decisions:** the seeded conversations carry sample agent decisions so the console shows the full picture. Real decisions start in stage 2.
- Checks: TypeScript clean, production build OK, 0 accessibility (axe) violations on 17 pages at desktop and phone size, 0 npm vulnerabilities.

## Stage 2: how Ada decides
`src/lib/agent/` holds the six steps:
1. **Prepare** (`redact.ts`): hide BVN, card, PIN and OTP; join the last 5 messages.
2–5. **Understand, extract, check, draft**: one model call returning JSON, checked with Zod (`types.ts`, `prompt.ts`, `providers.ts`).
   No key, a failed call or the daily cap → **offline rules** (`offline.ts`), so Ada never stops.
6. **Decide** (`policy.ts`): the model suggests; the policy decides, and can only make an action stricter.
   Money topics and rates off the rate card → officer. Complaints and fraud → manager. Below 70% sure → officer.
   Only approved templates are sent without a person, and the app fills them in (`render.ts`), not the model.

Other details:
- **Cache:** the same message never costs twice (`agent_cache` table). **Daily cap:** 150 model calls.
- **Live:** every website application is read by Ada as soon as it arrives; "Let Ada read N new messages" in the inbox handles any unread ones.
- **Try Ada** (`/try-ada` and `/console/try`): runs the agent and shows every step; sends and saves nothing; 10 tries a minute per visitor.
- **Test set** (`/console/tests`): 40 messages, a third in Pidgin, run one by one with a live score. The offline rules score 40/40 (they were written against this set). Add a key and run it again to score the real model.
- **Agent log** (`/console/log`): every decision with its rules, model, tokens and time.

### Add your Gemini key (cmd)
```
notepad .env.local
```
Paste your key after `GEMINI_API_KEY=` (remove the # at the start of the line), save, then stop and restart `npm run dev`.

## Stage 3: answering from Fenwa's documents (RAG)
- **Documents** (`src/lib/knowledge/docs.ts`): 8 policy documents, 30 passages: eligibility, rates and fees, documents, process, repayment, late payment, safety and data, complaints.
- **Retrieval** (`src/lib/knowledge/index.ts`): with a Gemini key, each passage and each question is turned into a 768-number embedding (`gemini-embedding-001`) and ranked by cosine similarity; without one, a BM25 keyword ranking. Passages below the minimum match are never used.
- **Grounded answers:** general policy questions are answered only from the passages found, and every answer shows its source. A grounded answer may be sent without a person; money and account questions still go to an officer, now with the policy answer already drafted.
- **Guardrails:** sources the model cites but retrieval did not find are thrown away; a question with no good match goes to a person ("answer not found in our documents").
- **Test set:** 8 policy questions now check that the right document is found ("right document found" score).
- After editing the documents: `npm run kb:build`.

## Stage 4: Zoho CRM through Make
Setup, click by click: **SETUP-MAKE-ZOHO.md**.
- **Flow:** Fenwa → one JSON event → Make custom webhook → router (filtered by event and a shared secret) → Zoho CRM *Create Contact + Create Deal* or *Update Deal stage* → Make answers with the Zoho IDs, saved on the contact and application.
- **Never blocks the customer:** the application is saved and answered first; the event waits in the `outbox` table and is sent straight after the response (`after()`), with 5 retries (2 to 32 minutes apart) and a **Retry queue** button.
- **In order:** a stage change waits until its deal exists in Zoho.
- **Only live data:** applications made on the website are synced; seeded demo data never reaches the CRM. Chat messages, BVNs and documents are never sent.
- **Console:** *Integrations* page (status, queue, stage mapping, sync log, test event); *Move to stage* on each application; Zoho IDs on the conversation page and a Zoho column on Applications.
- Code: `src/lib/crm/sync.ts`, `src/lib/crm-actions.ts`, `src/app/console/integrations/page.tsx`.
