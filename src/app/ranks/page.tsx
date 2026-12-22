'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Flame, Award, ShieldCheck, Zap, ArrowUpRight, Lock, AlertCircle } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { RankEmblem, RANK_CONFIG, RankType } from '@/components/RankEmblems';

export default function RanksPage() {
  const [totalXp, setTotalXp] = useState(140);
  const [currentStreak, setCurrentStreak] = useState(14);
  const [freezesLeft, setFreezesLeft] = useState(1);
  const [rankDownMessage, setRankDownMessage] = useState<string | null>(null);

  const ranksList: RankType[] = ['recruit', 'warrior', 'commander', 'titan', 'legend'];

  const getCurrentRank = (xp: number): { current: RankType; next: RankType | null; nextXp: number } => {
    if (xp >= 15000) return { current: 'legend', next: null, nextXp: 15000 };
    if (xp >= 6000) return { current: 'titan', next: 'legend', nextXp: 15000 };
    if (xp >= 2000) return { current: 'commander', next: 'titan', nextXp: 6000 };
    if (xp >= 500) return { current: 'warrior', next: 'commander', nextXp: 2000 };
    return { current: 'recruit', next: 'warrior', nextXp: 500 };
  };

  const { current: userRank, next: nextRank, nextXp } = getCurrentRank(totalXp);
  const currentConfig = RANK_CONFIG[userRank];
  const xpNeeded = nextXp - totalXp;
  const rankProgressPct = nextRank ? Math.min(100, Math.max(0, Math.round((totalXp / nextXp) * 100))) : 100;

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-[#F5F5F7] flex flex-col justify-between">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 pt-24 pb-16 space-y-8 w-full">
        {/* Header */}
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-widest text-[#FFB347]">
            LEVEL PROGRESSION
          </div>
          <h1 className="font-heading text-3xl sm:text-5xl uppercase tracking-wider text-white">
            RANKS, XP & <span className="text-[#FFB347]">FREEZES</span>
          </h1>
          <p className="text-sm text-[#A0A0AB]">
            Earn XP daily by completing tasks and day completion bonuses (+20 XP). Advance through 5 distinct ranks.
          </p>
        </div>

        {/* Rank Down Edge Case Banner if active */}
        {rankDownMessage && (
          <div className="p-4 rounded-xl bg-[#FFC247]/10 border border-[#FFC247]/30 flex items-start gap-3 text-xs text-[#FFC247]">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>{rankDownMessage}</div>
          </div>
        )}

        {/* User Rank Card */}
        <div className="glass-card p-6 sm:p-8 space-y-6 border-[#2A2A35] shadow-cardGlow">
          <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
            <div className="flex items-center gap-6">
              <RankEmblem rank={userRank} size={96} />
              <div className="space-y-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#FFB347]">
                  CURRENT RANK
                </span>
                <h2 className="font-heading text-3xl sm:text-4xl uppercase tracking-wider text-white">
                  {currentConfig.title}
                </h2>
                <p className="text-xs text-[#A0A0AB]">{currentConfig.description}</p>
                <div className="pt-2 font-mono text-sm text-white font-bold">
                  {totalXp} Total XP
                </div>
              </div>
            </div>

            {/* Streak & Freeze Status Box */}
            <div className="bg-[#0B0B0F] p-4 rounded-xl border border-[#2A2A35] space-y-3 min-w-[200px] text-center">
              <div className="flex items-center justify-center gap-1.5 text-[#FF6A1A] font-bold text-sm font-heading">
                <Flame className="w-5 h-5" fill="#FF6A1A" />
                <span>{currentStreak} DAY STREAK</span>
              </div>

              <div className="pt-2 border-t border-[#2A2A35] text-xs text-[#A0A0AB] space-y-1">
                <div className="flex items-center justify-center gap-1 text-white font-semibold">
                  <ShieldCheck className="w-4 h-4 text-[#3DDC97]" />
                  <span>{freezesLeft}/1 Freeze Available</span>
                </div>
                <p className="text-[11px]">Refills every Monday</p>
              </div>
            </div>
          </div>

          {/* Progress to next rank */}
          {nextRank ? (
            <div className="space-y-2 pt-4 border-t border-[#2A2A35]">
              <div className="flex justify-between text-xs">
                <span className="text-[#A0A0AB]">Progress to {RANK_CONFIG[nextRank].title}</span>
                <span className="text-white font-semibold font-mono">{xpNeeded} XP Needed</span>
              </div>

              <div className="w-full h-3 rounded-full bg-[#0B0B0F] border border-[#2A2A35] overflow-hidden">
                <div
                  className="h-full bg-accent-gradient transition-all duration-500"
                  style={{ width: `${rankProgressPct}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-lg bg-[#FFD700]/10 border border-[#FFD700]/30 text-xs text-[#FFD700] text-center font-bold uppercase tracking-wider">
              🏆 MAXIMUM RANK ACHIEVED — LEGENDARY DISCIPLINE!
            </div>
          )}
        </div>

        {/* Rank Hierarchy Breakdown */}
        <div className="space-y-4">
          <h2 className="font-heading text-2xl uppercase tracking-wider text-white">
            RANK <span className="text-[#FFB347]">HIERARCHY</span>
          </h2>

          <div className="space-y-3">
            {ranksList.map((r) => {
              const conf = RANK_CONFIG[r];
              const isCurrent = r === userRank;
              const isUnlocked = totalXp >= conf.minXp;

              return (
                <div
                  key={r}
                  className={`p-4 rounded-xl border flex items-center justify-between transition-all ${
                    isCurrent
                      ? 'bg-[#1C1C24] border-[#FFB347] shadow-accentGlowSubtle'
                      : isUnlocked
                      ? 'bg-[#14141A] border-[#2A2A35]'
                      : 'bg-[#0B0B0F] border-[#2A2A35] opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <RankEmblem rank={r} size={48} />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-heading text-base uppercase text-white tracking-wide">
                          {conf.title}
                        </h3>
                        {isCurrent && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-[#FFB347]/20 text-[#FFB347] font-bold">
                            YOUR RANK
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#A0A0AB]">{conf.description}</p>
                    </div>
                  </div>

                  <div className="text-right font-mono text-xs font-bold text-[#FFB347]">
                    {conf.minXp} XP
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
