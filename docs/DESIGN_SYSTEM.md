# DESIGN SYSTEM: [APP NAME]

Feel: a mix of fitness tracker, game and luxury watch app. Strong, minimal, confident. No clutter, no cartoon stock art, no generic template look.

## Tokens (define as CSS variables / Tailwind theme)
- bg: #0B0B0F | surface: #14141A | surface-2: #1C1C24 | border: #2A2A35
- text: #F5F5F7 | text-muted: #A0A0AB
- accent gradient: #FF6A1A -> #FFB347 | accent-glow: rgba(255,106,26,0.35)
- success: #3DDC97 | warning: #FFC247 | danger: #FF5A5F
- radius: 14px cards, 999px pills | spacing scale 4/8/12/16/24/32/48
- Contrast must meet WCAG AA on all text.

## Typography
- English headings: Bebas Neue or Oswald (heavy, uppercase, tracking +1%)
- Body/UI: Inter
- Hindi (all Devanagari text, headings included): Noto Sans Devanagari or Hind. The English display fonts do NOT support Devanagari, so verify fallbacks everywhere.
- Scale: 12/14/16/20/28/40/64

## Components
Primary button (gradient + soft glow), secondary (outline), task row with big circular check, progress ring, streak flame (animated), XP bar, rank badge, squad member card, leaderboard row, bottom tab bar (mobile) / side nav (desktop), toast, modal/sheet, skeleton loaders, empty states with encouraging copy.
Rank emblems as custom SVG: Recruit, Warrior, Commander, Titan, Legend (distinct silhouettes, metallic gradients, subtle glow on higher ranks).

## Motion
Framer Motion. Check-in: ring fills, flame pulses, short success animation. Page transitions 200-300 ms. Always respect `prefers-reduced-motion` (replace with instant state changes).

## Landing page (cinematic)
- Hero: full-screen, bold headline, "Join the next challenge" CTA. Background: looping video under 2 MB, with poster image, lazy-loaded, disabled on reduced-motion or data-saver.
- Sections: How it works (3 steps), Seasonal Arcs (4 cards), Squads, Ranks (badge showcase), FAQ, final CTA.
- Any counter/testimonial renders only from real data; otherwise the section is hidden.
- Copy tone: direct, motivating, respectful. Never shame, never promise medical results.

## App screens
Onboarding, Daily Plan (hero screen: make it unforgettable), Challenge detail, Progress, Squad, Profile/Settings, Admin (functional, minimal styling).

## Responsive and performance
360px phones to desktop. Tap targets 44px+. Optimize images (AVIF/WebP), subset fonts, lazy-load below the fold. Lighthouse mobile 90+.
