# Put Fenwa Credit live (Turso + Vercel)

Same steps as Kora. About 15 minutes.

## 1. Create the live database (Turso)
1. Open https://app.turso.tech and sign in (same account as Kora).
2. **Create Database** → name `fenwa-credit` → location **Frankfurt (aws-eu-central-1)** → Create.
3. Copy the **database URL** (starts with `libsql://`).
4. **Create Token** (read and write) → copy it.

## 2. Fill the live database from your laptop (cmd)
```
cd /d C:\Users\Hello\fenwa-credit
notepad .env.local
```
Set these lines (remove any # in front), save and close:
```
DATABASE_URL=libsql://fenwa-credit-<your-name>.aws-eu-central-1.turso.io
DATABASE_AUTH_TOKEN=<your token>
AI_PROVIDER=gemini
GEMINI_API_KEY=<your Gemini key>
```
Then:
```
npm run db:setup
```
It should say "Database: Turso (live)" and "Knowledge base: 30 chunks, embedded with Gemini".
(To go back to the local database later, put a # in front of the two DATABASE lines.)

## 3. Push the code to GitHub (private)
Create the repo at https://github.com/new → name `fenwa-credit` → **Private** → no README → Create. Then:
```
git init
git add -A
git commit -m "Stages 1-3: website, ops console, Ada agent with RAG"
git branch -M main
git remote add origin https://github.com/boluwatifemi23/fenwa-credit.git
git push -u origin main
```

## 4. Deploy on Vercel
1. Open https://vercel.com/new → **Import** `fenwa-credit`.
2. **Environment Variables**: add `DATABASE_URL`, `DATABASE_AUTH_TOKEN`, `AI_PROVIDER` (gemini) and `GEMINI_API_KEY` with the same values as above.
3. **Deploy**. Your link will look like `https://fenwa-credit.vercel.app` (Vercel adds a suffix if the name is taken).

## 5. Check
- `/try-ada`: ask "Una dey collect land papers?" → should say "Sent by Ada" with a source, running on gemini.
- `/console/tests` → Run the test set. This is the real model's score: note it for your CV.
- `/apply`: send a test application → it appears in `/console` with Ada's reply.

## Later updates
```
git add -A
git commit -m "Stage 5"
git push
```
Vercel redeploys by itself.

## Stage 4 settings on Vercel
Add `MAKE_WEBHOOK_URL`, `MAKE_SHARED_SECRET` (and optionally `ZOHO_DEAL_URL`) under Settings → Environment Variables, then Redeploy. See SETUP-MAKE-ZOHO.md.
