# SVT Task Capture — Test Environment Deployment Guide
### Beginner-Friendly · Step by Step · No Prior Experience Required

---

## Overview

You will complete four things in this guide:

1. Create a free Microsoft Azure account (gives you access to Entra ID)
2. Register the app in Azure so Microsoft knows it exists and can authenticate users
3. Deploy the app to Vercel so it has a live URL
4. Connect Azure and Vercel together so sign-in works

**Estimated time:** 30–45 minutes

**What you will need:**
- A personal Microsoft account (outlook.com, hotmail.com, or live.com)
  - If you do not have one you will create one in Step 1
- A GitHub account (you already have this)
- A credit card for Azure identity verification (you will not be charged)

---

---

# PART 1 — Microsoft Azure Account

---

## Step 1 — Create a Free Azure Account

> If you already have an Azure account, skip to Step 2.

**1.1** Open a browser and go to:
```
https://azure.microsoft.com/free
```

**1.2** Click the blue **"Start free"** button near the top of the page

**1.3** You will be asked to sign in with a Microsoft account
- If you have an outlook.com, hotmail.com, or live.com account — sign in with it
- If you do not have one, click **"Create one"** and follow the prompts to make a
  free personal Microsoft account. Use a personal email you check regularly.

**1.4** After signing in you will be taken to a sign-up form. Fill in:
- Your country/region
- First and last name
- Phone number (used to verify your identity via text message)
- Credit card details

  > Azure requires a card to prevent bot abuse. You are signing up for the
  > **free tier** — you will not be charged. A $0.00 authorization may appear
  > briefly but it drops off within a day or two.

**1.5** Check the agreement box and click **"Sign up"**

**1.6** After a short loading screen you will land on the Azure portal dashboard.
It looks like a dark header bar at the top with tiles below. This means your
account is active.

> **Bookmark this URL:** https://portal.azure.com
> You will return here several times during this guide.

---

---

# PART 2 — Microsoft Entra ID Setup

Entra ID is Microsoft's identity system. You are going to tell it that your app
exists and what permissions it needs.

---

## Step 2 — Open Microsoft Entra ID

**2.1** At the top of the Azure portal you will see a search bar that says
**"Search resources, services, and docs"**

**2.2** Click on it and type:
```
Microsoft Entra ID
```

**2.3** In the dropdown results you will see **"Microsoft Entra ID"** under Services.
Click it.

**2.4** You are now in the Entra ID section. On the left side you will see a
vertical menu (called the sidebar). You will be using this sidebar for the
next several steps.

---

## Step 3 — Create an App Registration

An app registration tells Microsoft that your web app exists and defines how
users sign in to it.

**3.1** In the left sidebar find and click **"App registrations"**

**3.2** Near the top of the page click **"+ New registration"**
(the + icon is next to the word New)

**3.3** A form will appear. Fill it in exactly as follows:

- **Name:**
  ```
  SVT Task Capture (Test)
  ```

- **Supported account types:**
  You will see four radio button options. Select the first one:
  ```
  Accounts in this organizational directory only (Single tenant)
  ```
  > This is important. It means only accounts from your Microsoft tenant
  > (your Azure account) can sign in. In production this will be the company
  > tenant, which means only company employees can access the app.

- **Redirect URI:**
  Leave this completely blank for now. You will come back and fill it in
  after Vercel gives you a URL in Part 3.

**3.4** Scroll down and click the blue **"Register"** button

**3.5** You will be taken to the Overview page for your new app registration.
This page has several IDs on it. You need to copy and save two of them now.

Look for these two fields on the page:

| What to save | Label on the page |
|---|---|
| `ENTRA_CLIENT_ID` | **Application (client) ID** |
| `ENTRA_TENANT_ID` | **Directory (tenant) ID** |

They look like this format:
```
xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
```

**Open a Notepad or text file and paste both values in now.** You will need
them in Part 3.

---

## Step 4 — Create a Client Secret

A client secret is a password the app uses to prove to Microsoft that it is
the real app and not an impostor.

**4.1** Look at the left sidebar. Find and click **"Certificates & secrets"**

**4.2** You will see three tabs near the top: Client secrets, Certificates,
Federated credentials. Make sure **Client secrets** is selected.

**4.3** Click **"+ New client secret"**

**4.4** A panel slides in from the right. Fill in:
- **Description:** `SVT Test Secret`
- **Expires:** Select **24 months**

**4.5** Click **"Add"**

**4.6** The secret will now appear in the table. You will see two columns:
**Value** and **Secret ID**.

> ⚠️ **Copy the Value column RIGHT NOW.**
> This is the only time Azure will show you this value.
> If you navigate away before copying it you will have to delete it and
> create a new one.

The value looks like a long string of random characters, for example:
```
abc8Q~dEfGhIjKlMnOpQrStUvWxYz1234567890ab
```

**Paste this into your Notepad file as `ENTRA_CLIENT_SECRET`.**

---

## Step 5 — Add API Permissions

Permissions tell Microsoft what the app is allowed to do on behalf of the
signed-in user. For testing you only need one permission.

**5.1** In the left sidebar click **"API permissions"**

**5.2** You will see a table that already has one permission listed:
`Microsoft Graph — User.Read — Delegated`. This was added automatically.
That is the only permission needed for the test environment.

**5.3** Click **"Grant admin consent for [your account name]"**
(the button is above the permissions table)

**5.4** A dialog box appears asking "Do you want to grant consent?"
Click **"Yes"**

**5.5** The Status column in the table will change to show a green checkmark
and the text "Granted for [your account]"

> This step pre-approves the permission so you will not see a consent
> prompt when you sign in to the app.

---

## Step 6 — Come Back Here After Part 3

You need a Vercel URL before you can complete the last Azure step (adding
the Redirect URI). Continue to Part 3 now and return here for Step 10.

---

---

# PART 3 — Vercel Deployment

Vercel is the platform that will host and run your app. It connects directly
to GitHub and deploys automatically when you push code.

---

## Step 7 — Create a Vercel Account

> If you already have a Vercel account, skip to Step 8.

**7.1** Go to:
```
https://vercel.com
```

**7.2** Click **"Sign Up"** in the top right corner

**7.3** On the sign-up page click **"Continue with GitHub"**

**7.4** GitHub will ask you to authorize Vercel. Click **"Authorize Vercel"**

**7.5** Vercel will ask you to choose a plan. Select **"Hobby"** (free).
Enter your name when prompted.

**7.6** You are now in the Vercel dashboard. It shows a mostly empty page
with the heading "Let's build something new."

---

## Step 8 — Generate a NextAuth Secret

Before deploying you need to create a secret key that NextAuth uses to
sign and encrypt session cookies. This is separate from the Azure secret.

**8.1** Go to this URL in your browser:
```
https://generate-secret.vercel.app/32
```

**8.2** The page will display a single line of random characters like:
```
K8mP2xQvLnRtYwZjA5sDfGhBcEuIoN7qV3yX1eW
```

**8.3** Copy this entire string and paste it into your Notepad file
as `NEXTAUTH_SECRET`.

---

## Step 9 — Import and Deploy the Project

**9.1** In the Vercel dashboard click **"Add New..."** then select **"Project"**

**9.2** You will see a list of your GitHub repositories. Find **task-capture**
and click the **"Import"** button next to it.

> If you do not see your repository, click **"Adjust GitHub App Permissions"**
> and grant Vercel access to the repository.

**9.3** You will land on a "Configure Project" screen. You will see sections for:
- Framework Preset (should auto-detect as Next.js)
- Root Directory
- Build and Output Settings
- Environment Variables

**Do not click Deploy yet.**

---

**9.4** Scroll down to the **"Environment Variables"** section.
This is where you enter all the credentials you have collected so far.

Click inside the **"Key"** field and add each variable one at a time.
For each one: type the key name, press Tab, type the value, then click **"Add"**.

Add all seven variables in the table below:

| Key | Value |
|---|---|
| `NEXTAUTH_URL` | Type exactly: `https://placeholder.vercel.app` (you will update this after deploy) |
| `NEXTAUTH_SECRET` | The value from Step 8 |
| `ENTRA_CLIENT_ID` | The Application (client) ID from Step 3.5 |
| `ENTRA_CLIENT_SECRET` | The secret Value from Step 4.6 |
| `ENTRA_TENANT_ID` | The Directory (tenant) ID from Step 3.5 |
| `REPORT_RECIPIENT_EMAIL` | Your own personal email address |
| `EMAIL_DEV_MODE` | `true` |

> **What is EMAIL_DEV_MODE?**
> Setting this to `true` means clicking "Submit Report" in the app will NOT
> send a real email. Instead the report details are written to Vercel's logs
> so you can confirm everything is working without needing Mail.Send permission.

**9.5** After adding all seven variables, scroll back up and click the
blue **"Deploy"** button.

**9.6** Vercel will show an animated build screen. Wait for it to complete —
this usually takes 1–2 minutes. You will see log output scrolling as it builds.

**9.7** When the build finishes you will see a success screen with a preview
screenshot of your app and a URL that looks like:
```
https://task-capture-abc123.vercel.app
```

**Copy this URL and add it to your Notepad file.**

---

## Step 10 — Update NEXTAUTH_URL With Your Real URL

The placeholder you entered earlier needs to be replaced with the real URL.

**10.1** In Vercel click on your project name to open the project dashboard

**10.2** Click **"Settings"** in the top navigation bar

**10.3** In the left sidebar click **"Environment Variables"**

**10.4** Find the row for `NEXTAUTH_URL`. Click the **pencil (edit) icon** on the right side of that row.

**10.5** Replace `https://placeholder.vercel.app` with your actual URL:
```
https://task-capture-abc123.vercel.app
```
Use your own subdomain, not the example above.

**10.6** Click **"Save"**

**10.7** Now redeploy so the app picks up the updated variable:
- Click **"Deployments"** in the top navigation bar
- Find the most recent deployment at the top of the list
- Click the **three dots (...)** on the right side of that row
- Click **"Redeploy"**
- Click **"Redeploy"** again in the confirmation dialog
- Wait for it to finish (~1–2 minutes)

---

---

# PART 4 — Connect Azure and Vercel

Now that Vercel has given you a URL you can go back to Azure and register it.
This is what allows Microsoft to redirect users back to your app after they
sign in.

---

## Step 11 — Add the Redirect URI in Azure

**11.1** Go back to [portal.azure.com](https://portal.azure.com)

**11.2** In the top search bar type **Microsoft Entra ID** and open it

**11.3** In the left sidebar click **"App registrations"**

**11.4** You will see your **"SVT Task Capture (Test)"** app in the list.
Click on it.

**11.5** In the left sidebar click **"Authentication"**

**11.6** Click **"+ Add a platform"**

**11.7** A panel slides in showing platform options with icons.
Click **"Web"** (it has a globe icon)

**11.8** A form appears asking for a Redirect URI. Enter:
```
https://task-capture-abc123.vercel.app/api/auth/callback/azure-ad
```
Replace `task-capture-abc123` with your actual Vercel subdomain.

> This tells Microsoft: "After a user signs in, send them back to this URL."
> Getting this wrong is the most common cause of sign-in errors.

**11.9** Below the URI field you will see a section called
**"Implicit grant and hybrid flows"**. Check the box next to **"ID tokens"**.

**11.10** Click **"Configure"**

**11.11** You will be taken back to the Authentication page. Scroll down and
click **"Save"** at the top of the page.

---

---

# PART 5 — Test the App

---

## Step 12 — Sign In

**12.1** Open your Vercel URL in a browser:
```
https://task-capture-abc123.vercel.app
```

**12.2** You should see the SVT Task Capture sign-in screen with a
**"Sign in with Microsoft"** button.

> If you see a Next.js error page instead, double-check that all 7
> environment variables are set in Vercel (Step 9.4) and that you redeployed
> after updating NEXTAUTH_URL (Step 10.7).

**12.3** Click **"Sign in with Microsoft"**

**12.4** You will be redirected to Microsoft's login page. Sign in with
your personal Microsoft account (the same one used to create the Azure account).

**12.5** After signing in Microsoft will redirect you back to the app.
You should now see the Task Capture form with your name displayed in the
top right corner of the header.

> If you are redirected to an error page with a code like `AADSTS50011`
> the Redirect URI does not match. Go back to Step 11 and verify the URL
> is entered exactly, including `https://` and no trailing slash.

---

## Step 13 — Submit a Test Report

**13.1** Fill in the form:
- **Task Name:** `Test Task`
- **Technician Name:** Your name
- **Date:** Today's date (pre-filled)

**13.2** Click **"Add Step"** and type a description in the text area

**13.3** Click **"Submit Report"**

**13.4** You should see a green toast notification at the bottom of the screen
saying **"Report sent successfully."**

---

## Step 14 — Verify in Vercel Logs

Since `EMAIL_DEV_MODE=true` no email was sent. Here is how to confirm
the report was processed correctly end to end.

**14.1** Go to [vercel.com](https://vercel.com) and open your project

**14.2** Click **"Functions"** in the top navigation bar

**14.3** You will see a list of API routes. Find **/api/send-report** and click it.

**14.4** Click **"View Function Logs"**

**14.5** You should see a log entry with `"event": "report_dev_preview"`.
It will look something like this:

```json
{
  "event": "report_dev_preview",
  "timestamp": "2026-04-18T10:00:00.000Z",
  "userEmail": "you@outlook.com",
  "subject": "Task Report: Test Task — Your Name (2026-04-18)",
  "recipient": "you@yourpersonalemail.com",
  "stepCount": 1,
  "note": "EMAIL_DEV_MODE=true — email was NOT sent."
}
```

If you see this entry, **the entire pipeline is working correctly.**
Authentication, session handling, form submission, and the email payload
are all functioning as they will in production.

---

---

# Summary of What You Built

| Component | Where it lives | What it does |
|---|---|---|
| App Registration | Azure / Entra ID | Lets Microsoft authenticate users into your app |
| Client Secret | Azure / Entra ID | Proves to Microsoft that requests come from your real app |
| Redirect URI | Azure / Entra ID | Tells Microsoft where to send users after sign-in |
| Vercel Project | Vercel | Hosts and runs the Next.js app |
| Environment Variables | Vercel | Stores all credentials securely server-side |
| EMAIL_DEV_MODE | Vercel env var | Bypasses email sending during testing |

---

# Switching to Production When Ready

When the company Azure tenant is configured, only update these four variables
in **Vercel → Settings → Environment Variables** and then redeploy.
No code changes are needed.

| Variable | Change to |
|---|---|
| `ENTRA_CLIENT_ID` | Company app registration Client ID |
| `ENTRA_CLIENT_SECRET` | Company app registration Client Secret |
| `ENTRA_TENANT_ID` | Company Directory (tenant) ID |
| `EMAIL_DEV_MODE` | Delete this variable entirely |

Refer to `DEPLOYMENT.md` for the full production setup walkthrough.

---

# Troubleshooting

| What you see | Most likely cause | What to do |
|---|---|---|
| Next.js error on the home page | Missing or wrong env vars | Check all 7 variables are set in Vercel and redeploy |
| Error page after clicking Sign in with Microsoft | Redirect URI mismatch | Re-check Step 11 — the URL must match exactly including https:// |
| `AADSTS50011` error code | Redirect URI not registered | Repeat Step 11 carefully |
| `AADSTS700016` error code | Wrong Client ID | Re-check ENTRA_CLIENT_ID in Vercel matches Azure |
| Signed in but Submit Report returns an error | NEXTAUTH_SECRET missing | Confirm it is set in Vercel env vars and redeploy |
| No log entry after submitting | EMAIL_DEV_MODE not set to true | Check the variable in Vercel env vars |
| Build fails on Vercel | One or more env vars missing | Confirm all 7 variables are present, then redeploy |
