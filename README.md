# ⚡ SwiftApply — Smart Job Application Assistant

A Chrome extension built for Carlton Dzingira that reads job postings, scores them, tailors your CV, generates cover letters, and auto-fills application forms — all with your final say.

## Features

- **Job Scoring** — Rates any job 1-100 based on your profile (experience, skills, remote preference, etc.)
- **Smart CV Selection** — Automatically picks the right CV template (IT Support / Customer Support / Operations)
- **AI CV Tailoring** — Uses Claude API to tailor the selected CV for the specific role (no fabrication)
- **AI Cover Letters** — Generates a custom cover letter per application
- **Auto-Fill** — Fills standard application form fields with human-like delays
- **Sidebar Preview** — Shows everything before you do anything — you have full control
- **Never auto-submits** — Apply, Edit, or Skip is always your decision

## Supported Sites

- Indeed.com
- Glassdoor.com
- Hiring Cafe
- Pracuj.pl
- LinkedIn
- Any company career page

## Setup

### 1. Load the extension in Chrome

1. Open Chrome and go to `chrome://extensions`
2. Enable **Developer mode** (toggle top right)
3. Click **Load unpacked**
4. Select the `swift-apply` folder
5. The ⚡ SwiftApply icon will appear in your toolbar

### 2. Add your Claude API Key

1. Click the ⚡ icon → Settings (⚙)
2. Paste your Claude API key (get one at [console.anthropic.com](https://console.anthropic.com))
3. Click **Save API Key** then **Test Connection**

> Without an API key, job scoring still works. CV tailoring and cover letter generation are disabled (shows base CV templates instead).

## Usage

1. Go to any job posting page (Indeed, Glassdoor, company page, etc.)
2. Click the ⚡ SwiftApply icon in your toolbar
3. Click **"Analyse This Job"**
4. The sidebar opens on the right showing:
   - Job match score (1-100) with colour indicator
   - Why it matches or doesn't match your profile
   - Which CV was selected and why
   - AI-tailored CV preview
   - Custom cover letter
5. When you're ready:
   - **Auto-Fill** — fills the form fields on the page
   - **Apply Now** — fills the form (you still click Submit yourself)
   - **Skip** — close the sidebar, move on

## Project Structure

```
swift-apply/
├── manifest.json              # Extension config (MV3)
├── background/
│   └── service-worker.js      # Handles Claude API calls
├── content/
│   └── content.js             # Main content script (sidebar + scraper + autofill)
├── sidebar/
│   └── sidebar.css            # Sidebar styles
├── popup/
│   ├── popup.html             # Extension popup
│   ├── popup.css
│   └── popup.js
├── options/
│   ├── options.html           # Settings page
│   ├── options.css
│   └── options.js
├── lib/
│   ├── profile.js             # Carlton's profile + CV templates
│   ├── scorer.js              # Job scoring engine
│   └── claude-api.js          # Claude API integration (module)
└── assets/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## CV Templates

| Template | Used for |
|---|---|
| IT Support CV | IT Support, Help Desk, IT Analyst, Security, QA, Game Tester |
| Customer Support CV | Customer Service, Support Agent, Representative |
| Operations / Admin CV | Operations, Admin, Coordinator, Platform Ops, Dispatcher |

## Score Guide

| Score | Colour | Meaning |
|---|---|---|
| 75–100 | 🟢 Green | Strong Match — definitely apply |
| 60–74 | 🟢 Green | Worth Applying — good shot |
| 45–59 | 🟡 Yellow | Weak Match — consider carefully |
| 1–44 | 🔴 Red | Skip — poor fit |
