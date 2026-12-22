# PRD: [APP NAME]

## 1. Product
Pitch: "Build unbreakable discipline. One day, one squad, one season at a time."
Audience: men aged 18-35, India first (college students, gym beginners, young professionals, exam aspirants), global later. Marketing speaks to men; signup is not gated by gender.
Purpose: structured daily routine (wake, workout, meals, water, deep-work block, phone-free window, sleep) through seasonal challenges such as "Winter Arc", kept alive all year by squads, streaks and ranks.
North-star metrics: Day-7 and Day-30 retention. Every decision should raise daily check-in completion.

## 2. Safety and content rules (highest precedence)
- 18+ only. Age confirmation at signup; store consent record; no data from minors.
- No medical claims. Never mention testosterone, hormones, supplements, boosters, or cures. Use: discipline, focus, strength, consistency, momentum.
- First-run note and footer: "General wellness guidance, not medical advice. Check with a doctor before starting a new fitness or diet routine."
- No calorie or macro targets, no crash diets. Meal content = general sample ideas only.
- If sleep window is under 7 hours: gentle warning plus a healthier suggestion.
- Every challenge has a weekly rest day.
- No shaming language anywhere (notifications, empty states, broken streaks).
- Social proof (participant counts, testimonials) must be real. Hide those sections until real data exists.

## 3. Tech stack
Next.js (App Router), TypeScript strict, Tailwind, Framer Motion. PWA (installable, offline check-ins via outbox, web push). Supabase (Auth: Google + email magic link; Postgres; RLS; Realtime). Analytics: PostHog or Plausible behind a consent banner. Rate-limit auth, invite and check-in endpoints. Target Lighthouse mobile 90+, works on low-end Android and slow networks. Provide `.env.example`.
iOS note: web push works only for installed PWAs, so add an in-app reminder banner and an optional email reminder fallback.

## 4. MVP features with acceptance criteria
1. **Onboarding** (under 60 seconds): goal, wake target, diet preference, pick a challenge.
   AC: a new user reaches their first Daily Plan in under 60 s with at most 5 taps/inputs after auth.
2. **Daily Plan**: checklist of the day's tasks; one-tap check-in.
   AC: completing a full day takes under 10 s; works offline; UI updates instantly (optimistic) and shows a subtle "synced" state.
3. **Challenges with fixed start dates**: Winter Arc (75 days, default), 30-day and 100-day templates.
   AC: user can join a scheduled challenge before it starts; the day counter and rest day are correct for their timezone.
4. **Streaks, XP, levels, ranks** (rules in SYNC_AND_RULES.md).
   AC: values always match server recomputation; never negative; never double-counted after sync.
5. **Squads** (3-10 members, invite link): leaderboard, daily completion view, emoji reactions. No free-text chat. Squads see completion status only, never notes. Leave and report options.
   AC: non-members cannot read any squad data (verified by RLS tests).
6. **Reminders**: motivating tone, user-set quiet hours, no shaming.
7. **Progress page**: weekly/monthly consistency chart, streak calendar, optional private notes.
8. **Sample Indian meal ideas** (dal, roti, paneer, eggs, sprouts, budget options), labelled general suggestions.
9. **Languages**: English and Hindi with switcher; i18n structured for more.
   AC: no untranslated keys on any screen; Devanagari renders correctly.
10. **Settings**: profile, notifications, language, timezone, data export, delete account.
    AC: export returns all user data as JSON; deletion removes personal data within the same request flow.
11. **Minimal /admin** (role-protected): create and schedule arcs and challenge templates.

## 5. Year-round engine
Arcs: Winter (Oct-Dec), Exam/New Year (Jan-Mar), Summer Shred (Apr-Jun), Monsoon Skill (Jul-Sep). Monthly mini-challenges (5 AM Club, No Sugar Month, Phone-Free Mornings). Shareable year-in-review card from the user's own stats (can ship after MVP launch; keep data model ready).

## 6. Not in MVP (leave extension points, do not build)
Payments, AI coach, wearables, free-text chat, phone OTP login, marketplace, native iOS/Android apps, ads, progress photos.

## 7. Privacy and compliance
Minimal data, privacy policy + terms pages, explicit consent at signup, working export and deletion (aligned with India's DPDP Act). Have a lawyer review policies before launch.

## 8. Analytics events
signup, onboarding_complete, daily_checkin, day7_active, day30_active.

## 9. Quality bar
Error, loading and empty states on every screen. Client and server validation. Playwright smoke tests: signup, onboarding, check-in (online and offline), squad join.
