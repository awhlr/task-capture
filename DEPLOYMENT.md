# SVT Task Capture — Vercel Deployment Guide

Full production deployment using Microsoft Entra ID for authentication
and Microsoft Graph API for email delivery — everything within the Microsoft ecosystem.

---

## What You Need Before Starting

- Admin access to the company [Azure Portal](https://portal.azure.com)
- A [Vercel](https://vercel.com) account
- The `task-capture` repo pushed to GitHub
- The recipient email address that will receive submitted reports

---

## Step 1 — Azure App Registration

> This registers the app with Microsoft so employees can sign in and
> the app can send email on their behalf.

### 1.1 Open Microsoft Entra ID

1. Go to [portal.azure.com](https://portal.azure.com)
2. Sign in with a company admin account
3. In the top search bar type **Microsoft Entra ID** and open it

---

### 1.2 Create the App Registration

1. In the left sidebar click **App registrations**
2. Click **+ New registration**
3. Fill in:
   - **Name:** `SVT Task Capture`
   - **Supported account types:** Select **"Accounts in this organizational directory only (Single tenant)"**
     > This is critical — it ensures only company employees can sign in
   - **Redirect URI:** Leave blank for now (added in Step 4)
4. Click **Register**

---

### 1.3 Save Your IDs

You will land on the app Overview page. Copy and save both values:

| Variable name | Where to find it |
|---|---|
| `ENTRA_CLIENT_ID` | **Application (client) ID** |
| `ENTRA_TENANT_ID` | **Directory (tenant) ID** |

---

### 1.4 Create a Client Secret

1. Left sidebar → **Certificates & secrets**
2. Click **+ New client secret**
3. Fill in:
   - **Description:** `SVT Task Capture Production`
   - **Expires:** 24 months
4. Click **Add**
5. Copy the **Value** column immediately — it disappears after you leave the page

> Save this as `ENTRA_CLIENT_SECRET`

---

### 1.5 Add API Permissions

1. Left sidebar → **API permissions**
2. Click **+ Add a permission → Microsoft Graph → Delegated permissions**
3. Search and check both:
   - `User.Read`
   - `Mail.Send`
4. Click **Add permissions**
5. Click **Grant admin consent for [Your Organization]** → **Yes**

> Admin consent means employees will not see any permission prompts when signing in.
> If the Grant button is greyed out you need a Global Administrator to do this step.

---

## Step 2 — Generate a NextAuth Secret

This is a random string used to sign session cookies. Generate one now so it's ready:

Open any terminal and run:

```bash
openssl rand -base64 32
```

Or use this web tool: [generate-secret.vercel.app/32](https://generate-secret.vercel.app/32)

Save the output — this is your `NEXTAUTH_SECRET`.

---

## Step 3 — Deploy to Vercel

### 3.1 Import the Repository

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **Add New → Project**
3. Find and select the `task-capture` GitHub repository
4. Click **Import**
5. Leave all build settings as default — Vercel auto-detects Next.js

---

### 3.2 Add Environment Variables

Before clicking Deploy, open the **Environment Variables** section and add all six:

| Variable | Value |
|---|---|
| `NEXTAUTH_URL` | Leave as placeholder for now — see Step 3.4 |
| `NEXTAUTH_SECRET` | The value generated in Step 2 |
| `ENTRA_CLIENT_ID` | From Step 1.3 |
| `ENTRA_CLIENT_SECRET` | From Step 1.4 |
| `ENTRA_TENANT_ID` | From Step 1.3 |
| `REPORT_RECIPIENT_EMAIL` | Email address that receives submitted reports |

Set each variable to apply to **Production**, **Preview**, and **Development**.

> For `NEXTAUTH_URL` enter a placeholder like `https://placeholder.vercel.app` for now.
> You will update it with the real URL in Step 3.4.

---

### 3.3 Deploy

Click **Deploy** and wait approximately 2 minutes for the build to complete.

Once finished Vercel will show you a URL such as:
```
https://task-capture-abc123.vercel.app
```

Copy this URL.

---

### 3.4 Update NEXTAUTH_URL

1. In Vercel go to your project → **Settings → Environment Variables**
2. Find `NEXTAUTH_URL` and update it to your exact deployment URL:
   ```
   https://task-capture-abc123.vercel.app
   ```
3. Go to **Deployments** → click the three-dot menu on the latest deployment → **Redeploy**

---

## Step 4 — Add the Redirect URI in Azure

Now that you have a Vercel URL, go back to Azure to complete the app registration.

1. Return to [portal.azure.com](https://portal.azure.com) → **Microsoft Entra ID → App registrations → SVT Task Capture**
2. Left sidebar → **Authentication**
3. Click **+ Add a platform → Web**
4. Enter the redirect URI:
   ```
   https://task-capture-abc123.vercel.app/api/auth/callback/azure-ad
   ```
   Replace `task-capture-abc123` with your actual Vercel subdomain
5. Under **Implicit grant and hybrid flows** check **ID tokens**
6. Click **Configure** then **Save**

> If you set up a custom domain later you will need to add a second redirect URI here for that domain as well.

---

## Step 5 — Set Up Auto-Deploy via GitHub Actions

Every push to `main` will automatically deploy to Vercel once these secrets are in place.

### 5.1 Get Your Vercel Token

1. Go to [vercel.com/account/tokens](https://vercel.com/account/tokens)
2. Click **Create** — name it `GitHub Actions SVT`
3. Copy the token — this is your `VERCEL_TOKEN`

---

### 5.2 Link the Project Locally

Run this in your project terminal:

```bash
npx vercel link
```

Follow the prompts. When finished a `.vercel/project.json` file is created:

```json
{
  "orgId": "YOUR_ORG_ID",
  "projectId": "YOUR_PROJECT_ID"
}
```

Copy both values.

> Do not commit `.vercel/project.json` to Git — add it to `.gitignore` if it isn't already.

---

### 5.3 Add Secrets to GitHub

1. Go to your GitHub repo → **Settings → Secrets and variables → Actions**
2. Click **New repository secret** for each:

| Secret | Value |
|---|---|
| `VERCEL_TOKEN` | From Step 5.1 |
| `VERCEL_ORG_ID` | `orgId` from `.vercel/project.json` |
| `VERCEL_PROJECT_ID` | `projectId` from `.vercel/project.json` |

From this point on, pushing to `main` triggers an automatic deployment.

---

## Step 6 — Verify Everything Works

### 6.1 Test Sign-In

1. Open your Vercel URL in a browser
2. You should see the **Sign in with Microsoft** screen
3. Sign in with a company Microsoft account
4. You should land on the Task Capture form with your name shown in the header

If you see an error after signing in check Step 4 — the redirect URI is the most common issue.

---

### 6.2 Test Report Submission

1. Fill in Task Name and Technician Name
2. Add at least one step
3. Click **Submit Report**
4. Check the recipient inbox for the report email — it will arrive from the signed-in user's mailbox

---

### 6.3 Verify the Audit Log

1. Vercel Dashboard → your project → **Functions** tab
2. Click **Logs**
3. After a successful submission you should see a structured entry:

```json
{
  "event": "report_submitted",
  "timestamp": "2026-04-18T10:00:00.000Z",
  "userEmail": "technician@company.com",
  "userId": "aad-object-id",
  "taskName": "Turbine Alignment Check",
  "stepCount": 4,
  "recipient": "supervisor@company.com"
}
```

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Error page after Microsoft sign-in | Redirect URI mismatch | Verify the URI in Step 4 exactly matches your Vercel URL — no trailing slash |
| `AADSTS50011` error | Redirect URI not registered | Re-check Step 4 |
| `AADSTS700016` error | Wrong Client ID | Verify `ENTRA_CLIENT_ID` in Vercel matches Azure |
| Sign-in works but Submit fails with 401 | Session not passing correctly | Confirm `NEXTAUTH_SECRET` is set and redeploy |
| `Mail.Send` permission error | Admin consent not granted | Return to Step 1.5 and grant admin consent |
| Email not received | Wrong recipient address | Check `REPORT_RECIPIENT_EMAIL` in Vercel env vars |
| Build fails | Missing env vars | Confirm all 6 variables are present in Vercel before deploying |
| Auto-deploy not triggering | Missing GitHub secrets | Re-check Step 5.3 |

---

## Switching Tenants Later

When migrating from the test environment to the company tenant, only update
these four variables in Vercel Settings → Environment Variables, then redeploy:

| Variable | Update to |
|---|---|
| `ENTRA_CLIENT_ID` | Company app registration Client ID |
| `ENTRA_CLIENT_SECRET` | Company app registration Client Secret |
| `ENTRA_TENANT_ID` | Company Directory tenant ID |
| `EMAIL_DEV_MODE` | Delete this variable entirely |

No code changes required.
