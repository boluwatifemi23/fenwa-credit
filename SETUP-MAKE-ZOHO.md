# Stage 4 setup: Make + Zoho CRM (about 30 minutes)

What you're building: **Fenwa → Make → Zoho CRM**.
A new website application creates a **Contact + Deal** in Zoho. When the stage changes in the console, the **Deal stage** changes in Zoho.
Everything uses free plans. Use only fictional test data.

You need: your Make account (free), your Zoho CRM account, and Fenwa running on your laptop (`npm run dev`).

---

## Part A: the webhook and the secret (5 min)

1. In Make: **Scenarios → Create a new scenario**. Click the name at the top left and call it **Fenwa → Zoho CRM**.
2. Click the big **+** → search **Webhooks** → choose **Custom webhook**.
3. Click **Add** → name it `Fenwa events` → **Save**.
4. Click **Copy address to clipboard**. It looks like `https://hook.eu2.make.com/abc123...`.
   Leave this window open: Make now says it is *listening for data*.
5. Make a secret on your laptop (cmd):
   ```
   node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
   ```
   Copy the long line it prints.
6. Open your settings:
   ```
   cd /d C:\Users\Hello\fenwa-credit
   notepad .env.local
   ```
   Add these two lines at the bottom, save and close:
   ```
   MAKE_WEBHOOK_URL=<the Make address>
   MAKE_SHARED_SECRET=<the long secret>
   ```
7. Stop the app (Ctrl+C, then Y) and start it again: `npm run dev`.
8. Open http://localhost:3000/console/integrations. It should say **Make: Connected**. Click **Send a test event**.
   In Make, the webhook should say **Successfully determined**. Make now knows the fields Fenwa sends.
   (If it says "not listening", click **Run once** at the bottom left of Make, then send the test again.)

## Part B: the router (2 min)

9. Hover the right side of the webhook circle → click the small **+** → search **Flow Control** → **Router**.
   The router splits the scenario into two paths: *new application* and *stage change*.

## Part C: path 1, new application → Contact + Deal (12 min)

10. Click the first empty circle after the router → search **Zoho CRM** → **Create a Record**.
11. **Connection → Add**. Pick the **Zoho data centre** that matches your Zoho address
    (`crm.zoho.com` → **com / US**, `crm.zoho.eu` → **EU**). Sign in to Zoho and click **Accept**.
12. **Module: Contacts.** Fill the fields by clicking in each box and picking from the webhook's items:
    - First Name → `contact: firstName`
    - Last Name → `contact: lastName`
    - Email → `contact: email`
    - Mobile (or Phone) → `contact: phone`
    - Description → `contact: business` then type ` · ` then `contact: businessType`
    → **Save**.
13. Hover the right side of that Zoho module → **+** → **Zoho CRM → Create a Record** again.
    **Module: Deals.**
    - Deal Name → `deal: name`
    - Amount → `deal: amount`
    - Closing Date → `deal: closingDate`
    - Stage → click the **Map** switch next to it, then pick `stage`
    - Contact Name → **Map** switch → pick **ID** from the *Contacts* module (step 12)
    - Description → `deal: description`
    - Pipeline (if Zoho shows it) → **Standard**
    → **Save**.
14. **+** after the Deal module → **Webhooks → Webhook response**.
    - Status: `200`
    - Body (type the braces and quotes, and pick the two IDs from the Zoho modules):
      ```
      {"contactId":"<ID from the Contacts module>","dealId":"<ID from the Deals module>"}
      ```
    - **Show advanced settings → Custom headers → Add item**: Key `Content-Type`, Value `application/json`
    → **Save**.
15. Click the **line between the router and the Contacts module** → **Set up a filter**:
    - Label: `New application`
    - Condition: `event` · **Text operators: Equal to** · `application.created`
    - **Add AND rule**: `secret` · **Text operators: Equal to** · *(paste your secret)*
    → **Save**.

## Part D: path 2, stage change → update the Deal (6 min)

16. Click the router → **Add route**. On the new empty circle → **Zoho CRM → Update a Record**.
    - Connection: the same one
    - Module: **Deals**
    - Record ID → `dealId`
    - Stage → **Map** switch → `stage`
    → **Save**.
17. **+** after it → **Webhooks → Webhook response**: Status `200`, Body `{"dealId":"<ID from the Update module>"}`,
    custom header `Content-Type: application/json` → **Save**.
18. Filter on the line before *Update a Record*:
    - Label: `Stage change`
    - `event` · Equal to · `application.stage`
    - AND `secret` · Equal to · *(your secret)*

## Part E: switch it on and test (5 min)

19. **Save** (Ctrl+S). At the bottom left, set scheduling to **Immediately as data arrives** and switch the scenario **ON**.
20. In Fenwa, http://localhost:3000/console/integrations → **Send a test event**.
    It should say *Zoho deal … was created*. In Zoho, **Deals** shows **FW-TEST · Test Stores** (delete it when you like).
21. Apply on http://localhost:3000/apply with a made-up person. Within seconds:
    the Contact and Deal appear in Zoho, and the sync log shows both IDs.
22. Open that application in the console → **Move to stage → Offer sent → Move**. The Zoho deal moves to *Proposal/Price Quote*.

## Part F: put it live (3 min)

23. Vercel → your **fenwa-credit** project → **Settings → Environment Variables** → add
    `MAKE_WEBHOOK_URL` and `MAKE_SHARED_SECRET` (same values) → **Deployments → … → Redeploy**.
24. Optional: link deal IDs to Zoho. Open any deal in Zoho and copy the address up to and including `Potentials/`, e.g.
    `https://crm.zoho.com/crm/org12345678/tab/Potentials/`. Add it as `ZOHO_DEAL_URL` in `.env.local` and Vercel.

---

## If something goes wrong
| You see | Fix |
|---|---|
| *Make: Not connected* | Both lines are in `.env.local` with no `#` in front, the secret has 16+ characters, and you restarted the app. |
| *Make answered 410/404* | The webhook was deleted or the address was copied wrong. Copy it again from the webhook module. |
| *Sent to Make; no Zoho IDs came back* | The scenario is off, a filter didn't pass (check the secret), or the Webhook response module is missing. Open the scenario's **History** in Make to see which step stopped. |
| Zoho error about **Stage** | Your Zoho stage names differ. Either rename them in Zoho, or set `ZOHO_STAGE_MAP`, e.g. `{"offer":"Offer Sent"}`. |
| Zoho error about a **required field** | Fill that field in the Deals module in Make (Zoho accounts can add required fields). |
| Failed items in the queue | Fix the cause, then press **Retry queue** on the Integrations page. Items retry on their own 5 times (2, 4, 8, 16, 32 minutes). |

Free plan limits: Make gives a monthly bundle of credits; each application uses a few. Zoho's free edition has a daily API limit far above what this demo uses.
