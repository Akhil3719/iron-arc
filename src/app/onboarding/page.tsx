'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Target, Clock, Utensils, Award, ArrowRight, CheckCircle2 } from 'lucide-react';
import { checkSleepDuration } from '@/lib/dateUtils';

export default function OnboardingPage() {
  const router = useRouter();

  // Onboarding state
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [displayName, setDisplayName] = useState('Warrior');
  const [goal, setGoal] = useState<'fitness' | 'focus' | 'discipline'>('discipline');
  const [wakeTarget, setWakeTarget] = useState('05:00');
  const [sleepTarget, setSleepTarget] = useState('22:00');
  const [dietPref, setDietPref] = useState<'veg' | 'non_veg' | 'eggetarian'>('veg');
  const [selectedChallenge, setSelectedChallenge] = useState('winter-arc-75');
  const [loading, setLoading] = useState(false);

  const sleepCheck = checkSleepDuration(wakeTarget, sleepTarget);

  const handleFinishOnboarding = () => {
    setLoading(true);

    // Save profile settings locally (and sync to server when authenticated)
    const profile = {
      display_name: displayName.trim() || 'Warrior',
      goal,
      wake_target: wakeTarget,
      sleep_target: sleepTarget,
      diet_pref: dietPref,
      timezone: 'Asia/Kolkata',
      language: 'en',
      age_confirmed_at: new Date().toISOString(),
      onboarded_at: new Date().toISOString(),
      selected_challenge: selectedChallenge,
    };

    localStorage.setItem('ironarc_profile', JSON.stringify(profile));

    setTimeout(() => {
      router.push('/daily');
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-[#F5F5F7] flex flex-col justify-center items-center p-4">
      {/* Glow background */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-[#FF6A1A]/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="w-full max-w-xl space-y-6 relative z-10">
        {/* Progress bar */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-accent-gradient flex items-center justify-center">
              <Flame className="w-4 h-4 text-[#0B0B0F]" fill="#0B0B0F" />
            </div>
            <span className="font-heading text-lg tracking-wider uppercase text-white">
              SETUP ROUTINE
            </span>
          </div>
          <span className="text-xs font-semibold text-[#A0A0AB]">STEP {step} OF 4</span>
        </div>

        <div className="w-full h-1.5 bg-[#1C1C24] rounded-full overflow-hidden border border-[#2A2A35]">
          <div
            className="h-full bg-accent-gradient transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>

        {/* Wizard Steps */}
        <div className="glass-card p-6 sm:p-8 border-[#2A2A35] min-h-[420px] flex flex-col justify-between shadow-cardGlow">
          <AnimatePresence mode="wait">
            {/* STEP 1: Name & Goal */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="font-heading text-2xl uppercase tracking-wider text-white">
                    WHAT IS YOUR MAIN <span className="text-[#FF6A1A]">FOCUS?</span>
                  </h2>
                  <p className="text-xs text-[#A0A0AB] mt-1">
                    Pick your primary objective for this seasonal arc.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#A0A0AB] uppercase tracking-wider mb-2">
                    Your Name / Handle
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Arjun"
                    maxLength={30}
                    className="w-full bg-[#0B0B0F] border border-[#2A2A35] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF6A1A]"
                  />
                </div>

                <div className="space-y-3 pt-2">
                  {[
                    { id: 'discipline', label: 'Unbreakable Discipline', desc: 'Routine, habit consistency, phone-free windows', icon: Target, color: '#FF6A1A' },
                    { id: 'fitness', label: 'Physical Fitness & Strength', desc: 'Workout, hydration, body conditioning', icon: Flame, color: '#3DDC97' },
                    { id: 'focus', label: 'Deep Work & Exam Focus', desc: '2h+ uninterrupted focus blocks & learning', icon: Award, color: '#FFB347' },
                  ].map((g) => {
                    const Icon = g.icon;
                    const isSelected = goal === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setGoal(g.id as any)}
                        className={`w-full p-4 rounded-xl text-left border flex items-center justify-between transition-all ${
                          isSelected
                            ? 'bg-[#1C1C24] border-[#FF6A1A] shadow-accentGlowSubtle'
                            : 'bg-[#0B0B0F] border-[#2A2A35] hover:border-[#FF6A1A]/40'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 rounded-lg bg-[#2A2A35] text-white">
                            <Icon className="w-5 h-5" style={{ color: g.color }} />
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-white">{g.label}</div>
                            <div className="text-xs text-[#A0A0AB]">{g.desc}</div>
                          </div>
                        </div>
                        {isSelected && <CheckCircle2 className="w-5 h-5 text-[#FF6A1A]" />}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* STEP 2: Wake & Sleep Targets */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="font-heading text-2xl uppercase tracking-wider text-white">
                    SET YOUR <span className="text-[#FF6A1A]">DAILY TIMINGS</span>
                  </h2>
                  <p className="text-xs text-[#A0A0AB] mt-1">
                    Your daily routine boundary (Asia/Kolkata timezone default).
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[#0B0B0F] border border-[#2A2A35] space-y-2">
                    <label className="block text-xs font-semibold text-[#A0A0AB] uppercase tracking-wider flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#FF6A1A]" />
                      <span>Wake Target</span>
                    </label>
                    <input
                      type="time"
                      value={wakeTarget}
                      onChange={(e) => setWakeTarget(e.target.value)}
                      className="w-full bg-[#14141A] border border-[#2A2A35] rounded-lg p-2.5 text-lg font-mono text-white text-center focus:outline-none focus:border-[#FF6A1A]"
                    />
                  </div>

                  <div className="p-4 rounded-xl bg-[#0B0B0F] border border-[#2A2A35] space-y-2">
                    <label className="block text-xs font-semibold text-[#A0A0AB] uppercase tracking-wider flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#3DDC97]" />
                      <span>Sleep Target</span>
                    </label>
                    <input
                      type="time"
                      value={sleepTarget}
                      onChange={(e) => setSleepTarget(e.target.value)}
                      className="w-full bg-[#14141A] border border-[#2A2A35] rounded-lg p-2.5 text-lg font-mono text-white text-center focus:outline-none focus:border-[#FF6A1A]"
                    />
                  </div>
                </div>

                {/* Sleep duration check warning */}
                {sleepCheck.isUnderSevenHours && (
                  <div className="p-4 rounded-xl bg-[#FFC247]/10 border border-[#FFC247]/30 text-xs text-[#FFC247] space-y-1">
                    <div className="font-semibold">{sleepCheck.message}</div>
                    <div className="text-[#A0A0AB] leading-normal">{sleepCheck.suggestion}</div>
                  </div>
                )}
              </motion.div>
            )}

            {/* STEP 3: Diet Preference */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="font-heading text-2xl uppercase tracking-wider text-white">
                    DIET <span className="text-[#FF6A1A]">PREFERENCE</span>
                  </h2>
                  <p className="text-xs text-[#A0A0AB] mt-1">
                    Customizes sample Indian meal ideas (general suggestions, no macro targets).
                  </p>
                </div>

                <div className="space-y-3">
                  {[
                    { id: 'veg', label: 'Vegetarian', desc: 'Dal, Paneer, Sprouts, Whole Grains' },
                    { id: 'eggetarian', label: 'Eggetarian', desc: 'Vegetarian + Eggs & Scrambles' },
                    { id: 'non_veg', label: 'Non-Vegetarian', desc: 'Chicken, Fish, Eggs & Whole Foods' },
                  ].map((d) => {
                    const isSelected = dietPref === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setDietPref(d.id as any)}
                        className={`w-full p-4 rounded-xl text-left border flex items-center justify-between transition-all ${
                          isSelected
                            ? 'bg-[#1C1C24] border-[#FF6A1A] shadow-accentGlowSubtle'
                            : 'bg-[#0B0B0F] border-[#2A2A35] hover:border-[#FF6A1A]/40'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-semibold text-white">{d.label}</div>
                          <div className="text-xs text-[#A0A0AB]">{d.desc}</div>
                        </div>
                        {isSelected && <CheckCircle2 className="w-5 h-5 text-[#FF6A1A]" />}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* STEP 4: Pick Seasonal Challenge */}
            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="font-heading text-2xl uppercase tracking-wider text-white">
                    SELECT YOUR <span className="text-[#FF6A1A]">SEASONAL ARC</span>
                  </h2>
                  <p className="text-xs text-[#A0A0AB] mt-1">
                    Every challenge has a weekly rest day (Sunday) built-in.
                  </p>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      id: 'winter-arc-75',
                      title: 'WINTER ARC (75 DAYS)',
                      tag: 'DEFAULT & RECOMMENDED',
                      desc: '7 Core Daily Tasks • 1 Rest Day/Week • Oct 1 - Dec 14',
                    },
                    {
                      id: 'focus-30',
                      title: '30-DAY FOCUS SPRINT',
                      tag: 'SHORT ARC',
                      desc: '5 Core Daily Tasks • Ideal for beginners & exam prep',
                    },
                    {
                      id: 'discipline-100',
                      title: '100-DAY DISCIPLINE ARC',
                      tag: 'EXTREME ARC',
                      desc: '8 Core Daily Tasks • Complete lifestyle transformation',
                    },
                  ].map((c) => {
                    const isSelected = selectedChallenge === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedChallenge(c.id)}
                        className={`w-full p-4 rounded-xl text-left border transition-all ${
                          isSelected
                            ? 'bg-[#1C1C24] border-[#FF6A1A] shadow-accentGlowSubtle'
                            : 'bg-[#0B0B0F] border-[#2A2A35] hover:border-[#FF6A1A]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-heading text-base uppercase text-white">{c.title}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-[#FF6A1A]/20 text-[#FF6A1A] font-bold">
                            {c.tag}
                          </span>
                        </div>
                        <div className="text-xs text-[#A0A0AB]">{c.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-6 border-t border-[#2A2A35] mt-6">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((step - 1) as any)}
                className="btn-secondary text-xs px-5 py-2.5"
              >
                Back
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((step + 1) as any)}
                className="btn-primary text-xs px-6 py-2.5"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinishOnboarding}
                disabled={loading}
                className="btn-primary text-xs px-8 py-3"
              >
                <span>{loading ? 'Initializing Routine...' : 'Enter Daily Plan'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
