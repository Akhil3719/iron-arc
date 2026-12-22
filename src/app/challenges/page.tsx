'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Flame, Compass, Calendar, CheckCircle2, ShieldCheck, Clock, Award, ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export default function ChallengesPage() {
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    const savedProf = localStorage.getItem('ironarc_profile');
    if (savedProf) {
      try { setProfile(JSON.parse(savedProf)); } catch (e) {}
    }
  }, []);

  const activeChallenge = {
    title: 'WINTER ARC 2026',
    templateSlug: 'winter-arc-75',
    durationDays: 75,
    currentDay: 14,
    startsOn: '2026-10-01',
    endsOn: '2026-12-14',
    restWeekday: 0, // Sunday
    status: 'active',
    tasksCount: 7,
  };

  const challengeTemplates = [
    {
      slug: 'winter-arc-75',
      title: 'WINTER ARC 75',
      duration: '75 Days',
      season: 'WINTER (OCT - DEC)',
      description: 'The ultimate season of solitary focus. Lock in before the year ends and build unbreakable momentum.',
      tasks: ['Wake 5 AM', '45 Min Workout', 'Healthy Meal', '3L Water', '2Hr Deep Work', 'No Phone Night', '7+ Hr Sleep'],
      isEnrolled: true,
    },
    {
      slug: 'focus-30',
      title: '30-DAY FOCUS SPRINT',
      duration: '30 Days',
      season: 'EXAM & NEW YEAR (JAN - MAR)',
      description: 'High-intensity focus sprint tailored for exam aspirants, college students, and product builders.',
      tasks: ['Wake 6 AM', '2Hr Deep Work', '3L Water', 'Clean Diet', 'Phone-Free Night'],
      isEnrolled: false,
    },
    {
      slug: 'discipline-100',
      title: '100-DAY DISCIPLINE ARC',
      duration: '100 Days',
      season: 'SUMMER SHRED (APR - JUN)',
      description: 'Complete lifestyle and body transformation arc. Build unshakable daily habits.',
      tasks: ['Wake 5 AM', '60 Min Workout', 'Clean Diet', '4L Water', '2Hr Deep Work', 'Reading', 'Phone-Free Night', '7+ Hr Sleep'],
      isEnrolled: false,
    },
    {
      slug: 'monsoon-skill-60',
      title: 'MONSOON SKILL ARC',
      duration: '60 Days',
      season: 'MONSOON (JUL - SEP)',
      description: 'Deep technical learning, reading, and high-impact skill acquisition block.',
      tasks: ['3hr Skill Focus', 'Daily Reading', 'Physical Activity', '3L Water', 'Zero Distractions'],
      isEnrolled: false,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-[#F5F5F7] flex flex-col justify-between">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 pt-24 pb-16 space-y-8 w-full">
        {/* Header */}
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-widest text-[#FF6A1A]">
            SEASONAL ENGINE
          </div>
          <h1 className="font-heading text-3xl sm:text-5xl uppercase tracking-wider text-white">
            CHALLENGES & <span className="text-[#FF6A1A]">SEASONAL ARCS</span>
          </h1>
          <p className="text-sm text-[#A0A0AB]">
            Explore structured seasonal challenges built with weekly rest days for sustained consistency.
          </p>
        </div>

        {/* Active Enrollment Card */}
        <div className="glass-card p-6 sm:p-8 border-[#FF6A1A]/50 relative overflow-hidden shadow-cardGlow">
          <div className="absolute top-0 right-0 px-4 py-1.5 rounded-bl-xl bg-[#FF6A1A] text-[#0B0B0F] font-heading uppercase text-xs font-bold tracking-wider">
            YOUR ACTIVE ENROLLMENT
          </div>

          <div className="space-y-6 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs text-[#3DDC97] font-semibold tracking-wider uppercase">
                  ● ACTIVE CHALLENGE
                </span>
                <h2 className="font-heading text-3xl uppercase tracking-wider text-white mt-1">
                  {activeChallenge.title}
                </h2>
                <p className="text-xs text-[#A0A0AB] mt-1 font-mono">
                  {activeChallenge.startsOn} to {activeChallenge.endsOn} • Asia/Kolkata
                </p>
              </div>

              <div className="bg-[#0B0B0F] p-4 rounded-xl border border-[#2A2A35] text-center">
                <div className="font-heading text-3xl font-bold text-[#FF6A1A]">
                  DAY {activeChallenge.currentDay}
                </div>
                <div className="text-xs text-[#A0A0AB]">of {activeChallenge.durationDays} Days</div>
              </div>
            </div>

            {/* Progress bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-[#A0A0AB]">
                <span>Challenge Completion Progress</span>
                <span className="text-white font-semibold">
                  {Math.round((activeChallenge.currentDay / activeChallenge.durationDays) * 100)}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#0B0B0F] border border-[#2A2A35] overflow-hidden">
                <div
                  className="h-full bg-accent-gradient transition-all duration-500"
                  style={{ width: `${(activeChallenge.currentDay / activeChallenge.durationDays) * 100}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#2A2A35]">
              <div className="flex items-center gap-2 text-xs text-[#3DDC97]">
                <ShieldCheck className="w-4 h-4" />
                <span>Weekly Rest Day: Sunday (Tasks Optional)</span>
              </div>

              <Link href="/daily" className="btn-primary text-xs px-6 py-2.5">
                <span>Go to Daily Plan Checklist</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* All Challenge Templates */}
        <div className="space-y-4">
          <h2 className="font-heading text-2xl uppercase tracking-wider text-white">
            SEASONAL ARC <span className="text-[#FF6A1A]">TEMPLATES</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {challengeTemplates.map((t) => (
              <div
                key={t.slug}
                className={`glass-card p-6 flex flex-col justify-between space-y-4 transition-colors ${
                  t.isEnrolled ? 'border-[#FF6A1A]' : 'border-[#2A2A35] hover:border-[#FF6A1A]/40'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold tracking-wider px-2.5 py-0.5 rounded bg-[#1C1C24] text-[#FFB347] border border-[#2A2A35]">
                      {t.duration}
                    </span>
                    <span className="text-[11px] text-[#A0A0AB]">{t.season}</span>
                  </div>

                  <h3 className="font-heading text-xl uppercase tracking-wider text-white">
                    {t.title}
                  </h3>

                  <p className="text-xs text-[#A0A0AB] leading-relaxed">{t.description}</p>
                </div>

                <div className="space-y-3 pt-3 border-t border-[#2A2A35]">
                  <div className="text-xs font-semibold text-white">Daily Task Structure:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {t.tasks.map((task, idx) => (
                      <span key={idx} className="text-[11px] px-2 py-0.5 rounded bg-[#0B0B0F] text-[#F5F5F7] border border-[#2A2A35]">
                        ✓ {task}
                      </span>
                    ))}
                  </div>

                  {t.isEnrolled ? (
                    <div className="p-2.5 rounded-lg bg-[#3DDC97]/10 text-[#3DDC97] text-xs font-semibold text-center border border-[#3DDC97]/30">
                      Currently Enrolled
                    </div>
                  ) : (
                    <button className="btn-secondary w-full text-xs py-2.5">
                      View Challenge Details
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
