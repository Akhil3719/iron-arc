'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Shield, Plus, Calendar, CheckCircle2, AlertTriangle, FileText } from 'lucide-react';

export default function AdminPage() {
  const [isAdmin, setIsAdmin] = useState(true);
  const [arcTitle, setArcTitle] = useState('');
  const [arcSlug, setArcSlug] = useState('');
  const [season, setSeason] = useState<'winter' | 'exam_new_year' | 'summer' | 'monsoon' | 'custom'>('custom');
  const [startsOn, setStartsOn] = useState('');
  const [endsOn, setEndsOn] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [existingArcs, setExistingArcs] = useState([
    { id: 'arc-1', slug: 'winter-arc-2026', title: 'Winter Arc 2026', season: 'winter', starts_on: '2026-10-01', ends_on: '2026-12-14', is_published: true },
    { id: 'arc-2', slug: 'exam-new-year-2027', title: 'Exam & New Year Arc 2027', season: 'exam_new_year', starts_on: '2027-01-01', ends_on: '2027-03-31', is_published: true },
  ]);

  const [reports, setReports] = useState([
    { id: 'rep-1', reporter: 'User B', target: 'Spam Squad Name', reason: 'Inappropriate squad title', status: 'open', date: '2026-10-01' },
  ]);

  const handleCreateArc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!arcTitle || !arcSlug || !startsOn || !endsOn) return;

    const newArc = {
      id: 'arc-' + Date.now(),
      slug: arcSlug.toLowerCase(),
      title: arcTitle,
      season,
      starts_on: startsOn,
      ends_on: endsOn,
      is_published: isPublished,
    };

    setExistingArcs([newArc, ...existingArcs]);
    setArcTitle('');
    setArcSlug('');
    setStartsOn('');
    setEndsOn('');
    setToastMessage(`Seasonal Arc "${newArc.title}" scheduled successfully!`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleResolveReport = (reportId: string) => {
    setReports(reports.map(r => r.id === reportId ? { ...r, status: 'reviewed' } : r));
    setToastMessage('Report marked as reviewed.');
    setTimeout(() => setToastMessage(null), 2500);
  };

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-[#F5F5F7] flex flex-col justify-between">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 pt-24 pb-16 space-y-8 w-full">
        {/* Toast */}
        {toastMessage && (
          <div className="fixed top-20 right-4 z-50 p-4 rounded-xl bg-[#3DDC97] text-[#0B0B0F] font-bold text-xs shadow-2xl">
            {toastMessage}
          </div>
        )}

        {/* Header */}
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-widest text-[#FF6A1A]">
            ROLE-PROTECTED ADMIN PORTAL
          </div>
          <h1 className="font-heading text-3xl sm:text-5xl uppercase tracking-wider text-white">
            ADMINISTRATOR <span className="text-[#FF6A1A]">DASHBOARD</span>
          </h1>
          <p className="text-sm text-[#A0A0AB]">
            Create and schedule seasonal arcs, challenge templates, and manage content moderation reports.
          </p>
        </div>

        {/* Create Seasonal Arc Form */}
        <div className="glass-card p-6 sm:p-8 space-y-6 border-[#2A2A35]">
          <div className="flex items-center gap-2 border-b border-[#2A2A35] pb-4">
            <Shield className="w-5 h-5 text-[#FF6A1A]" />
            <h2 className="font-heading text-xl uppercase tracking-wider text-white">
              SCHEDULE NEW SEASONAL ARC
            </h2>
          </div>

          <form onSubmit={handleCreateArc} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#A0A0AB] uppercase tracking-wider mb-2">
                  Arc Title
                </label>
                <input
                  type="text"
                  required
                  value={arcTitle}
                  onChange={(e) => setArcTitle(e.target.value)}
                  placeholder="e.g. Summer Shred 2027"
                  className="w-full bg-[#0B0B0F] border border-[#2A2A35] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF6A1A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A0AB] uppercase tracking-wider mb-2">
                  Slug Identifier
                </label>
                <input
                  type="text"
                  required
                  value={arcSlug}
                  onChange={(e) => setArcSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                  placeholder="e.g. summer-shred-2027"
                  className="w-full bg-[#0B0B0F] border border-[#2A2A35] rounded-xl px-4 py-3 text-sm font-mono text-white focus:outline-none focus:border-[#FF6A1A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A0AB] uppercase tracking-wider mb-2">
                  Season Category
                </label>
                <select
                  value={season}
                  onChange={(e) => setSeason(e.target.value as any)}
                  className="w-full bg-[#0B0B0F] border border-[#2A2A35] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF6A1A]"
                >
                  <option value="winter">Winter Arc (Oct-Dec)</option>
                  <option value="exam_new_year">Exam & New Year (Jan-Mar)</option>
                  <option value="summer">Summer Shred (Apr-Jun)</option>
                  <option value="monsoon">Monsoon Skill (Jul-Sep)</option>
                  <option value="custom">Custom Arc</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A0AB] uppercase tracking-wider mb-2">
                  Publish Status
                </label>
                <button
                  type="button"
                  onClick={() => setIsPublished(!isPublished)}
                  className={`w-full py-3 px-4 rounded-xl text-xs font-semibold border transition-all ${
                    isPublished
                      ? 'bg-[#3DDC97]/20 border-[#3DDC97] text-[#3DDC97]'
                      : 'bg-[#0B0B0F] border-[#2A2A35] text-[#A0A0AB]'
                  }`}
                >
                  {isPublished ? '● Published Immediately' : 'Draft / Unpublished'}
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A0AB] uppercase tracking-wider mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  required
                  value={startsOn}
                  onChange={(e) => setStartsOn(e.target.value)}
                  className="w-full bg-[#0B0B0F] border border-[#2A2A35] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF6A1A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A0AB] uppercase tracking-wider mb-2">
                  End Date
                </label>
                <input
                  type="date"
                  required
                  value={endsOn}
                  onChange={(e) => setEndsOn(e.target.value)}
                  className="w-full bg-[#0B0B0F] border border-[#2A2A35] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF6A1A]"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button type="submit" className="btn-primary text-xs px-8 py-3">
                <Plus className="w-4 h-4" />
                <span>Create Seasonal Arc</span>
              </button>
            </div>
          </form>
        </div>

        {/* Existing Arcs List */}
        <div className="glass-card p-6 sm:p-8 space-y-4 border-[#2A2A35]">
          <h2 className="font-heading text-xl uppercase tracking-wider text-white">
            PUBLISHED ARCS ({existingArcs.length})
          </h2>

          <div className="space-y-3">
            {existingArcs.map((a) => (
              <div key={a.id} className="p-4 rounded-xl bg-[#1C1C24] border border-[#2A2A35] flex items-center justify-between">
                <div>
                  <div className="font-semibold text-sm text-white">{a.title}</div>
                  <div className="text-xs text-[#A0A0AB] font-mono">{a.starts_on} to {a.ends_on} • Slug: {a.slug}</div>
                </div>
                <span className="text-[10px] px-2.5 py-1 rounded bg-[#3DDC97]/20 text-[#3DDC97] font-bold border border-[#3DDC97]/30">
                  {a.season.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Moderation Reports List */}
        <div className="glass-card p-6 sm:p-8 space-y-4 border-[#2A2A35]">
          <h2 className="font-heading text-xl uppercase tracking-wider text-white">
            MODERATION REPORTS ({reports.length})
          </h2>

          <div className="space-y-3">
            {reports.map((r) => (
              <div key={r.id} className="p-4 rounded-xl bg-[#1C1C24] border border-[#2A2A35] flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs text-[#FF5A5F] font-semibold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Report by {r.reporter}</span>
                  </div>
                  <div className="text-sm font-semibold text-white">{r.reason}</div>
                  <div className="text-xs text-[#A0A0AB]">Target: {r.target} • {r.date}</div>
                </div>

                {r.status === 'open' ? (
                  <button
                    onClick={() => handleResolveReport(r.id)}
                    className="btn-secondary text-xs px-4 py-2 text-[#3DDC97] border-[#3DDC97]/40 hover:border-[#3DDC97]"
                  >
                    Mark Reviewed
                  </button>
                ) : (
                  <span className="text-xs text-[#3DDC97] font-semibold">✓ Reviewed</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
