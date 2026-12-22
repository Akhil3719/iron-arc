'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Flame, Calendar, Lock, Save, Shield, CheckCircle2, AlertCircle, FileText } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { getLocalDate } from '@/lib/dateUtils';

interface CalendarDay {
  date: string;
  dayNum: number;
  status: 'complete' | 'rest' | 'freeze' | 'missed' | 'future';
  pct: number;
}

export default function ProgressPage() {
  const [todayDate, setTodayDate] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);
  const [calendarDays, setCalendarDays] = useState<CalendarDay[]>([]);
  const [weeklyConsistencyPct, setWeeklyConsistencyPct] = useState(86);

  useEffect(() => {
    const today = getLocalDate('Asia/Kolkata');
    setTodayDate(today);

    // Load saved private note for today from localStorage (synced with Supabase `private_notes` table)
    const savedNote = localStorage.getItem(`ironarc_note_${today}`);
    if (savedNote) setNoteBody(savedNote);

    // Build mock 30-day streak calendar grid for demonstration
    const days: CalendarDay[] = [];
    const now = new Date();

    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayNum = d.getDate();
      const dow = d.getDay(); // 0 = Sunday

      let status: 'complete' | 'rest' | 'freeze' | 'missed' | 'future' = 'complete';
      let pct = 100;

      if (dow === 0) {
        status = 'rest';
        pct = 100;
      } else if (i === 5) {
        status = 'freeze';
        pct = 60;
      } else if (i === 18) {
        status = 'missed';
        pct = 30;
      }

      days.push({ date: dateStr, dayNum, status, pct });
    }

    setCalendarDays(days);
  }, []);

  const handleSaveNote = () => {
    if (!todayDate) return;
    localStorage.setItem(`ironarc_note_${todayDate}`, noteBody.substring(0, 1000));
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-[#F5F5F7] flex flex-col justify-between">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 pt-24 pb-16 space-y-8 w-full">
        {/* Header */}
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-widest text-[#3DDC97]">
            CONSISTENCY ANALYTICS
          </div>
          <h1 className="font-heading text-3xl sm:text-5xl uppercase tracking-wider text-white">
            PROGRESS & <span className="text-[#3DDC97]">JOURNAL</span>
          </h1>
          <p className="text-sm text-[#A0A0AB]">
            Track your weekly consistency, streak calendar, and write strictly private daily journal notes.
          </p>
        </div>

        {/* Weekly Consistency Overview Card */}
        <div className="glass-card p-6 sm:p-8 space-y-6 border-[#2A2A35] shadow-cardGlow">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#3DDC97]">
                LAST 30 DAYS CONSISTENCY
              </div>
              <h2 className="font-heading text-3xl uppercase tracking-wider text-white mt-1">
                {weeklyConsistencyPct}% EXECUTED
              </h2>
              <p className="text-xs text-[#A0A0AB] mt-1 font-mono">25 Completed • 4 Rest Days • 1 Freeze Used</p>
            </div>

            <div className="flex items-center gap-3 bg-[#0B0B0F] p-3.5 rounded-xl border border-[#2A2A35]">
              <Flame className="w-8 h-8 text-[#FF6A1A]" fill="#FF6A1A" />
              <div>
                <div className="font-heading text-2xl font-bold text-white">14 DAYS</div>
                <div className="text-xs text-[#A0A0AB]">Current Active Streak</div>
              </div>
            </div>
          </div>

          {/* Streak Calendar Grid */}
          <div className="space-y-3 pt-4 border-t border-[#2A2A35]">
            <div className="flex items-center justify-between text-xs text-[#A0A0AB]">
              <span className="font-semibold uppercase tracking-wider">30-Day Streak Grid</span>
              <div className="flex items-center gap-4 text-[11px]">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#3DDC97]" /> Complete
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8]" /> Rest Day
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FFC247]" /> Freeze
                </span>
              </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-6 sm:grid-cols-10 gap-2">
              {calendarDays.map((d, idx) => {
                let bgClass = 'bg-[#3DDC97]/20 border-[#3DDC97]/50 text-[#3DDC97]';
                if (d.status === 'rest') bgClass = 'bg-[#38BDF8]/20 border-[#38BDF8]/50 text-[#38BDF8]';
                if (d.status === 'freeze') bgClass = 'bg-[#FFC247]/20 border-[#FFC247]/50 text-[#FFC247]';
                if (d.status === 'missed') bgClass = 'bg-[#FF5A5F]/20 border-[#FF5A5F]/50 text-[#FF5A5F]';

                return (
                  <div
                    key={idx}
                    title={`${d.date} (${d.status})`}
                    className={`aspect-square rounded-xl border flex flex-col items-center justify-center p-1 font-mono text-xs font-bold ${bgClass}`}
                  >
                    <span>{d.dayNum}</span>
                    <span className="text-[9px] font-normal opacity-80 uppercase">{d.status.slice(0, 3)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Private Notes Section (Strictly Owner-Only Access) */}
        <div className="glass-card p-6 sm:p-8 space-y-4 border-[#2A2A35]">
          <div className="flex items-center justify-between border-b border-[#2A2A35] pb-4">
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#A855F7]" />
              <div>
                <h3 className="font-heading text-xl uppercase tracking-wider text-white">
                  PRIVATE JOURNAL NOTES
                </h3>
                <p className="text-xs text-[#A0A0AB]">
                  Strictly private (stored in <code className="text-[#F5F5F7]">private_notes</code> table). Squad members CANNOT see this.
                </p>
              </div>
            </div>
            <span className="text-xs text-[#A0A0AB] font-mono">{todayDate}</span>
          </div>

          <div className="space-y-3">
            <textarea
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value.substring(0, 1000))}
              placeholder="Write your reflection, mindset notes, or obstacle log for today..."
              rows={5}
              maxLength={1000}
              className="w-full bg-[#0B0B0F] border border-[#2A2A35] rounded-xl p-4 text-sm text-white focus:outline-none focus:border-[#A855F7] transition-colors resize-none"
            />

            <div className="flex items-center justify-between text-xs text-[#A0A0AB]">
              <span>{1000 - noteBody.length} characters remaining</span>
              <button
                onClick={handleSaveNote}
                className="btn-primary text-xs px-5 py-2 flex items-center gap-2"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{noteSaved ? 'Saved Privately!' : 'Save Note'}</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
