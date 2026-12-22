'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { RankEmblem, RANK_CONFIG, RankType } from '@/components/RankEmblems';
import {
  Flame,
  Shield,
  Zap,
  Calendar,
  CheckCircle2,
  Users,
  ChevronDown,
  ArrowRight,
  Sparkles,
  Lock,
  WifiOff,
  Award,
} from 'lucide-react';

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const ranksList: RankType[] = ['recruit', 'warrior', 'commander', 'titan', 'legend'];

  const arcsData = [
    {
      slug: 'winter-arc-75',
      season: 'winter',
      title: 'WINTER ARC',
      dates: 'OCT 1 - DEC 14 (75 DAYS)',
      tag: 'FEATURED ARC',
      tagColor: 'bg-[#FF6A1A]/20 text-[#FF6A1A] border-[#FF6A1A]/40',
      description: 'The ultimate season of solitary focus. Lock in before the year ends and build unbreakable momentum.',
      tasks: ['Wake 5 AM', '45 Min Workout', 'Healthy Meal', '3L Water', '2Hr Deep Work', 'No Phone Night', '7+ Hr Sleep'],
    },
    {
      slug: 'exam-new-year-90',
      season: 'exam_new_year',
      title: 'EXAM & NEW YEAR ARC',
      dates: 'JAN 1 - MAR 31 (90 DAYS)',
      tag: 'UPCOMING',
      tagColor: 'bg-[#FFC247]/20 text-[#FFC247] border-[#FFC247]/40',
      description: 'Peak academic preparation and high-discipline execution to dominate exams and start the year strong.',
      tasks: ['Wake 6 AM', 'Deep Work Block', '3L Water', 'Clean Diet', 'Phone-Free Window', 'Night Review'],
    },
    {
      slug: 'summer-shred-60',
      season: 'summer',
      title: 'SUMMER SHRED',
      dates: 'APR 1 - JUN 30 (90 DAYS)',
      tag: 'SEASONAL',
      tagColor: 'bg-[#3DDC97]/20 text-[#3DDC97] border-[#3DDC97]/40',
      description: 'Body transformation and peak physical conditioning. Build strength, endurance, and daily momentum.',
      tasks: ['Morning Hydration', 'Physical Workout', 'Clean Meals', '4L Water', 'Mobility Session', 'Sleep Target'],
    },
    {
      slug: 'monsoon-skill-60',
      season: 'monsoon',
      title: 'MONSOON SKILL',
      dates: 'JUL 1 - SEP 30 (90 DAYS)',
      tag: 'SEASONAL',
      tagColor: 'bg-[#A855F7]/20 text-[#A855F7] border-[#A855F7]/40',
      description: 'Deep technical learning, reading, and high-impact skill acquisition during rainy months.',
      tasks: ['3hr Skill Focus', 'Daily Reading', 'Physical Active Window', 'Hydration Target', 'Zero Distractions'],
    },
  ];

  const faqs = [
    {
      q: 'Who is this platform designed for?',
      a: 'Iron Arc is built for individuals aged 18+ seeking extreme daily structure, consistency, and routine discipline. Signup requires adult age confirmation (18+ only).',
    },
    {
      q: 'How do offline check-ins work?',
      a: 'You can check off your daily tasks even with zero internet connection. Your actions are saved locally in an encrypted outbox and automatically synced to the server once you reconnect.',
    },
    {
      q: 'How do Squads work and is my privacy protected?',
      a: 'Squads consist of 3-10 members. Squad members see ONLY whether you completed your daily target (Complete/Incomplete) and rest day status. Squad members CANNOT see your private journal notes or personal data. There is no free-text chat; only encouraging emoji reactions (🔥, 💪, 👏, ⚡).',
    },
    {
      q: 'Is this medical or diet advice?',
      a: 'No. Iron Arc provides general wellness guidance and routine tracking only, not medical or clinical advice. Always consult a healthcare professional before starting new exercise or diet regimens.',
    },
    {
      q: 'Are rest days included in challenges?',
      a: 'Yes. Every challenge template features a weekly rest day (e.g. Sunday). Rest days allow your body and mind to recover, and missing tasks on a rest day will neither reset nor break your streak.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-[#F5F5F7] flex flex-col font-sans selection:bg-[#FF6A1A] selection:text-black">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative min-h-screen flex items-center justify-center pt-24 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Ambient Glows & Background Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#FF6A1A]/15 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-[#3DDC97]/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(#2A2A35_1px,transparent_1px)] [background-size:32px_32px] opacity-20 pointer-events-none" />

        <div className="relative max-w-5xl mx-auto text-center space-y-8 z-10">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#14141A] border border-[#2A2A35] shadow-accentGlowSubtle"
          >
            <Sparkles className="w-4 h-4 text-[#FF6A1A]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[#F5F5F7]">
              Seasonal Challenge Engine • Winter Arc Live
            </span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-heading text-4xl sm:text-6xl md:text-7xl uppercase tracking-tight font-extrabold leading-[1.05]"
          >
            BUILD UNBREAKABLE <br className="hidden sm:block" />
            <span className="bg-accent-gradient bg-clip-text text-transparent text-glow">
              DISCIPLINE & MOMENTUM
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg sm:text-xl text-[#A0A0AB] max-w-2xl mx-auto leading-relaxed font-normal"
          >
            One day, one squad, one season at a time. Master your daily routine—wake, workout, meals, water, deep work, and sleep—with offline outbox check-ins.
          </motion.p>

          {/* Action CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <Link href="/onboarding" className="btn-primary w-full sm:w-auto text-base px-8 py-4">
              <span>Join Winter Arc Challenge</span>
              <ArrowRight className="w-5 h-5" />
            </Link>

            <Link href="#arcs" className="btn-secondary w-full sm:w-auto text-base px-8 py-4">
              <span>Explore Seasonal Arcs</span>
            </Link>
          </motion.div>

          {/* Feature Highlights Pills */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="pt-10 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
          >
            <div className="glass-card p-4 flex items-center justify-center gap-2 text-xs font-medium text-[#A0A0AB]">
              <WifiOff className="w-4 h-4 text-[#3DDC97]" />
              <span>1-Tap Offline Sync</span>
            </div>
            <div className="glass-card p-4 flex items-center justify-center gap-2 text-xs font-medium text-[#A0A0AB]">
              <Users className="w-4 h-4 text-[#FF6A1A]" />
              <span>3-10 Member Squads</span>
            </div>
            <div className="glass-card p-4 flex items-center justify-center gap-2 text-xs font-medium text-[#A0A0AB]">
              <Flame className="w-4 h-4 text-[#FFB347]" />
              <span>Streaks & Ranks</span>
            </div>
            <div className="glass-card p-4 flex items-center justify-center gap-2 text-xs font-medium text-[#A0A0AB]">
              <Lock className="w-4 h-4 text-[#A855F7]" />
              <span>Strict Privacy (DPDP)</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* HOW IT WORKS (3 STEPS) */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#14141A]/50 border-y border-[#2A2A35]">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <h2 className="font-heading text-3xl sm:text-4xl uppercase tracking-wider text-white">
              HOW <span className="text-[#FF6A1A]">IRON ARC</span> WORKS
            </h2>
            <p className="text-[#A0A0AB] max-w-xl mx-auto text-sm sm:text-base">
              A daily discipline system built to eliminate friction and maximize consistency.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="glass-card p-8 relative overflow-hidden group">
              <div className="w-12 h-12 rounded-xl bg-[#FF6A1A]/10 border border-[#FF6A1A]/30 flex items-center justify-center text-[#FF6A1A] font-heading text-xl font-bold mb-6 group-hover:scale-110 transition-transform">
                01
              </div>
              <h3 className="font-heading text-xl uppercase tracking-wide text-white mb-3">
                PICK A SEASONAL ARC
              </h3>
              <p className="text-sm text-[#A0A0AB] leading-relaxed">
                Commit to fixed-duration challenges like the 75-day Winter Arc or 30-day Focus. Built with weekly rest days for sustained recovery.
              </p>
            </div>

            {/* Step 2 */}
            <div className="glass-card p-8 relative overflow-hidden group">
              <div className="w-12 h-12 rounded-xl bg-[#3DDC97]/10 border border-[#3DDC97]/30 flex items-center justify-center text-[#3DDC97] font-heading text-xl font-bold mb-6 group-hover:scale-110 transition-transform">
                02
              </div>
              <h3 className="font-heading text-xl uppercase tracking-wide text-white mb-3">
                JOIN A SQUAD
              </h3>
              <p className="text-sm text-[#A0A0AB] leading-relaxed">
                Team up with 3 to 10 disciplined members. Share daily completion status only—no free-text chat noise, no shaming language.
              </p>
            </div>

            {/* Step 3 */}
            <div className="glass-card p-8 relative overflow-hidden group">
              <div className="w-12 h-12 rounded-xl bg-[#FFB347]/10 border border-[#FFB347]/30 flex items-center justify-center text-[#FFB347] font-heading text-xl font-bold mb-6 group-hover:scale-110 transition-transform">
                03
              </div>
              <h3 className="font-heading text-xl uppercase tracking-wide text-white mb-3">
                1-TAP CHECK-IN & RANKS
              </h3>
              <p className="text-sm text-[#A0A0AB] leading-relaxed">
                Complete your daily routine offline or online. Earn XP, maintain streaks with weekly freezes, and advance from Recruit to Legend.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SEASONAL ARCS SECTION */}
      <section id="arcs" className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#FF6A1A]">
                YEAR-ROUND ENGINE
              </span>
              <h2 className="font-heading text-3xl sm:text-5xl uppercase tracking-wider text-white mt-1">
                SEASONAL <span className="text-[#FF6A1A]">CHALLENGE ARCS</span>
              </h2>
            </div>
            <p className="text-sm text-[#A0A0AB] max-w-md">
              Structured year-round discipline cycles designed for India’s climate, academic calendars, and lifestyle seasons.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {arcsData.map((arc) => (
              <div key={arc.slug} className="glass-card p-8 flex flex-col justify-between space-y-6 relative group">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`text-[11px] font-bold tracking-wider px-3 py-1 rounded-full border ${arc.tagColor}`}>
                      {arc.tag}
                    </span>
                    <span className="text-xs text-[#A0A0AB] font-mono">{arc.dates}</span>
                  </div>

                  <h3 className="font-heading text-2xl uppercase tracking-wide text-white group-hover:text-[#FF6A1A] transition-colors">
                    {arc.title}
                  </h3>

                  <p className="text-sm text-[#A0A0AB] leading-relaxed">
                    {arc.description}
                  </p>
                </div>

                <div className="space-y-4 pt-4 border-t border-[#2A2A35]">
                  <div className="text-xs font-semibold uppercase tracking-wider text-white">Daily Tasks Includes:</div>
                  <div className="flex flex-wrap gap-2">
                    {arc.tasks.map((task, i) => (
                      <span key={i} className="text-xs px-2.5 py-1 rounded-md bg-[#1C1C24] text-[#F5F5F7] border border-[#2A2A35]">
                        ✓ {task}
                      </span>
                    ))}
                  </div>

                  <Link href="/onboarding" className="btn-secondary w-full text-center text-xs py-3 mt-2 block">
                    Select This Challenge
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SQUADS & COMMUNITY PRIVACY */}
      <section id="squads" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#14141A]/40 border-y border-[#2A2A35]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#3DDC97]">
              SQUAD ACCOUNTABILITY
            </span>
            <h2 className="font-heading text-3xl sm:text-5xl uppercase tracking-wider text-white">
              DISCIPLINE IS CONTAGIOUS. <br />
              <span className="text-[#3DDC97]">ZERO DRAMA. ZERO SHAMING.</span>
            </h2>
            <p className="text-base text-[#A0A0AB] leading-relaxed">
              Squads bring 3 to 10 members together for mutual encouragement. Squad members see only your daily completion status (Done / Not Done)—never your private notes or sensitive data.
            </p>

            <ul className="space-y-3 text-sm text-[#F5F5F7]">
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#3DDC97]" />
                <span>No free-text chat noise or toxic spam</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#3DDC97]" />
                <span>Instant 1-tap emoji reactions (🔥, 💪, 👏, ⚡)</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#3DDC97]" />
                <span>Leaderboards calculated strictly from server check-ins</span>
              </li>
            </ul>

            <div className="pt-2">
              <Link href="/onboarding" className="btn-primary text-sm px-6 py-3.5">
                <span>Create or Join a Squad</span>
              </Link>
            </div>
          </div>

          {/* Squad Mockup Preview */}
          <div className="glass-card p-6 space-y-4 shadow-cardGlow border-[#2A2A35]">
            <div className="flex items-center justify-between border-b border-[#2A2A35] pb-4">
              <div>
                <h4 className="font-heading text-lg text-white uppercase tracking-wider">ALPHA SQUAD 01</h4>
                <p className="text-xs text-[#A0A0AB]">Winter Arc • 6/10 Members Active</p>
              </div>
              <span className="text-xs px-3 py-1 rounded-full bg-[#3DDC97]/20 text-[#3DDC97] border border-[#3DDC97]/40 font-semibold">
                DAY 14 / 75
              </span>
            </div>

            <div className="space-y-3">
              {[
                { name: 'Arjun K.', status: 'Completed Today', streak: '14 Days', emoji: '🔥', complete: true },
                { name: 'Vikram S.', status: 'Completed Today', streak: '14 Days', emoji: '💪', complete: true },
                { name: 'Rahul M.', status: 'Rest Day (Sunday)', streak: '12 Days', emoji: '⚡', complete: true },
                { name: 'Rohan P.', status: 'In Progress', streak: '8 Days', emoji: '👏', complete: false },
              ].map((m, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-[#1C1C24] border border-[#2A2A35]">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#2A2A35] flex items-center justify-center font-bold text-xs text-white">
                      {m.name.charAt(0)}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">{m.name}</div>
                      <div className="text-xs text-[#A0A0AB]">{m.status}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-[#FFB347] font-semibold">🔥 {m.streak}</span>
                    <button className="p-1.5 rounded-full bg-[#2A2A35] text-sm hover:scale-110 transition-transform">
                      {m.emoji}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* RANKS & LEVELS SHOWCASE */}
      <section id="ranks" className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#FFB347]">
              XP & LEVEL PROGRESSION
            </span>
            <h2 className="font-heading text-3xl sm:text-5xl uppercase tracking-wider text-white">
              EARN YOUR <span className="text-[#FFB347]">RANK EMBLEM</span>
            </h2>
            <p className="text-sm sm:text-base text-[#A0A0AB] max-w-xl mx-auto">
              Every completed task grants XP. Finish your required daily plan for +20 completion bonus XP. Rebuild your rank from Recruit to Legend.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
            {ranksList.map((rankKey) => {
              const conf = RANK_CONFIG[rankKey];
              return (
                <div key={rankKey} className="glass-card p-6 flex flex-col items-center text-center space-y-4 hover:border-[#FFB347]/50 transition-colors">
                  <RankEmblem rank={rankKey} size={72} />
                  <div>
                    <h3 className="font-heading text-lg uppercase tracking-wide text-white">{conf.title}</h3>
                    <p className="text-xs text-[#FFB347] font-semibold mt-0.5">{conf.minXp} XP Required</p>
                  </div>
                  <p className="text-xs text-[#A0A0AB] leading-normal">{conf.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#14141A]/50 border-t border-[#2A2A35]">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h2 className="font-heading text-3xl uppercase tracking-wider text-white">
              FREQUENTLY ASKED <span className="text-[#FF6A1A]">QUESTIONS</span>
            </h2>
            <p className="text-sm text-[#A0A0AB]">Clear answers on privacy, routine rules, and squad features.</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="glass-card border-[#2A2A35] overflow-hidden">
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-white hover:text-[#FF6A1A] transition-colors focus:outline-none"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-[#FF6A1A] transition-transform duration-200 ${openFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-[#A0A0AB] leading-relaxed border-t border-[#2A2A35]/50 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden text-center">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#FF6A1A]/10 to-transparent pointer-events-none" />
        <div className="max-w-4xl mx-auto space-y-8 relative z-10">
          <h2 className="font-heading text-4xl sm:text-6xl uppercase tracking-tight font-extrabold text-white">
            READY TO JOIN THE <span className="text-[#FF6A1A]">NEXT CHALLENGE?</span>
          </h2>
          <p className="text-base sm:text-lg text-[#A0A0AB] max-w-xl mx-auto">
            Setup your goal, wake target, and daily plan in under 60 seconds.
          </p>

          <div>
            <Link href="/onboarding" className="btn-primary text-base px-10 py-4 shadow-accentGlow">
              <span>Start Your Routine Now</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
