# 🛡️ Iron Arc — Discipline & Habit-Challenge Platform

> **Pitch**: *"Build unbreakable discipline. One day, one squad, one season at a time."*

Iron Arc is a responsive web application and installable Progressive Web App (PWA) designed for peak daily routine execution (wake, workout, meals, water, deep work, phone-free windows, and sleep) through seasonal challenge arcs such as **Winter Arc**.

---

## 🚀 Key Features & Capabilities

1. **Under 60-Second Onboarding**:
   - 5-tap setup for goal selection, wake/sleep targets, diet preference, and seasonal challenge selection.
2. **Daily Plan Checklist (Hero Screen)**:
   - 1-tap check-in with optimistic UI updates, ring fill progress, flame pulse animation, and subtle sync indicators (`synced` / `syncing` / `offline`).
   - Sunday rest day protection banner (`rest_weekday = 0`).
   - Sleep target window check (<7h warning and healthier suggestion).
3. **IndexedDB Offline Outbox Sync**:
   - Keyed strictly by `user_id` to prevent cross-user data leaks on shared devices.
   - Automatic batching (max 50) and background flush triggers (`online` window event, app focus, and check-in actions).
4. **4 Seasonal Challenge Arcs**:
   - **Winter Arc** (75 Days, Oct-Dec) — Default active arc.
   - **Exam & New Year Arc** (90 Days, Jan-Mar).
   - **Summer Shred** (60 Days, Apr-Jun).
   - **Monsoon Skill** (60 Days, Jul-Sep).
5. **Squad Accountability (3–10 Members)**:
   - Squad members see **completion status ONLY** (Done / Not Done / Rest Day).
   - Zero free-text chat noise; 1-tap emoji reactions (`🔥`, `💪`, `👏`, `⚡`).
   - Private journal notes and checklist details remain 100% hidden.
   - Leave squad & violation report options (`reports` table).
6. **Streaks, XP, Levels & Ranks**:
   - 5 custom vector metallic SVG rank emblems: **Recruit** (0 XP), **Warrior** (500 XP), **Commander** (2,000 XP), **Titan** (6,000 XP), and **Legend** (15,000 XP).
   - Weekly freeze refill indicator (1 freeze per Monday-started week).
7. **Progress Analytics & Private Journal**:
   - 30-day consistency percentage overview.
   - Visual 30-day streak calendar grid (complete, rest, freeze, missed days).
   - Owner-only private journal editor (stored in `private_notes` table, max 1000 characters).
8. **DPDP Act Compliance & Privacy Features**:
   - Working Data Export (`export_my_data` RPC downloads complete personal data as JSON).
   - Account Deletion (`delete_my_account` RPC removes personal profile and check-in logs).
9. **Role-Protected Admin Portal (`/admin`)**:
   - Manage and publish seasonal arcs and challenge templates.
   - Review moderation reports.

---

## ⚠️ Safety & Content Compliance Rules

- **18+ Only**: Adult age confirmation required at signup; consent record saved in `consents` table.
- **General Wellness Disclaimer**: Mandatory note on landing page, footer, and meal modal:
  > *"General wellness guidance, not medical advice. Check with a doctor before starting a new fitness or diet routine."*
- **Sample Indian Meals**: Labeled general whole-food suggestions (dal, roti, paneer, eggs, sprouts). No calorie/macro targets, no crash diets.
- **Weekly Rest Days**: Built into every challenge template (Sunday default). Tasks are optional on rest days and never break streaks.
- **No Shaming Language**: Respectful, encouraging tone throughout notifications, empty states, and progress views.
- **No Fake Social Proof**: Counters and testimonials render strictly from real database metrics.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router), React 19, TypeScript (Strict).
- **Styling**: Tailwind CSS, Vanilla CSS Design Tokens, Framer Motion.
- **Database & Auth**: Supabase (PostgreSQL, Row Level Security, RPC Functions, Auth).
- **Offline Storage**: IndexedDB Client Outbox.
- **Testing**: Vitest (SQL & Database RLS/RPC Unit Tests), Playwright (E2E Smoke Tests).

---

## 📦 Local Installation & Setup

### 1. Prerequisites
- Node.js v18+ or v20+
- npm / npx

### 2. Clone Repository & Install Dependencies
```bash
git clone https://github.com/Akhil3719/iron-arc.git
cd iron-arc
npm install
```

### 3. Environment Variables Setup
Copy `.env.example` to `.env.local` and add your Supabase project credentials:
```bash
cp .env.example .env.local
```

Example `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-supabase-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. Database Migrations
Deploy the SQL migrations under `supabase/migrations/` to your Supabase project in sequential order:
1. `supabase/migrations/20261001000000_initial_schema.sql` (Creates 19 tables).
2. `supabase/migrations/20261001000001_rls_policies.sql` (Enables RLS & FORCE RLS policies).
3. `supabase/migrations/20261001000002_rpc_functions.sql` (Deploys core SECURITY DEFINER RPCs).

### 5. Run Database Unit Tests
```bash
npm run test
```

### 6. Start Development Server
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## 🚢 Production Build & Deployment

### Build Next.js Production Bundle
```bash
npm run build
```

### Deploy to Vercel
1. Push project repository to GitHub / GitLab.
2. Import project into Vercel Dashboard.
3. Configure Environment Variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
4. Click **Deploy**.

---

## 📄 License
ISC License. Designed for peak daily focus and momentum.
