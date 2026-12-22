'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import {
  Users,
  ShieldCheck,
  Flame,
  Plus,
  UserPlus,
  LogOut,
  Flag,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  AlertCircle,
  X,
} from 'lucide-react';
import { getLocalDate } from '@/lib/dateUtils';

interface SquadMember {
  id: string;
  name: string;
  isComplete: boolean;
  isRestDay: boolean;
  streak: number;
  reactionsReceived: Record<string, number>;
}

export default function SquadsPage() {
  const [inSquad, setInSquad] = useState(true);
  const [inviteCode, setInviteCode] = useState('ALPHA75');
  const [codeCopied, setCodeCopied] = useState(false);
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [reportReason, setReportReason] = useState('');
  const [reportTargetUser, setReportTargetUser] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [members, setMembers] = useState<SquadMember[]>([
    { id: 'usr-1', name: 'Arjun K. (Owner)', isComplete: true, isRestDay: false, streak: 14, reactionsReceived: { '🔥': 5, '💪': 3 } },
    { id: 'usr-2', name: 'Vikram S.', isComplete: true, isRestDay: false, streak: 14, reactionsReceived: { '🔥': 4, '⚡': 2 } },
    { id: 'usr-3', name: 'Rahul M.', isComplete: false, isRestDay: false, streak: 12, reactionsReceived: { '👏': 3 } },
    { id: 'usr-4', name: 'Rohan P.', isComplete: true, isRestDay: false, streak: 10, reactionsReceived: { '💪': 2 } },
    { id: 'usr-5', name: 'Karan T.', isComplete: false, isRestDay: false, streak: 7, reactionsReceived: {} },
  ]);

  const copyInviteCode = () => {
    navigator.clipboard.writeText(inviteCode);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const handleSendReaction = (targetUserId: string, emoji: string) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id === targetUserId) {
          const currentCount = m.reactionsReceived[emoji] || 0;
          return {
            ...m,
            reactionsReceived: { ...m.reactionsReceived, [emoji]: currentCount + 1 },
          };
        }
        return m;
      })
    );
    setToastMessage(`Sent ${emoji} reaction!`);
    setTimeout(() => setToastMessage(null), 2000);
  };

  const handleJoinSquad = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCodeInput.trim()) return;
    setInSquad(true);
    setJoinModalOpen(false);
    setToastMessage('Successfully joined squad!');
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleLeaveSquad = () => {
    if (confirm('Are you sure you want to leave this squad?')) {
      setInSquad(false);
      setToastMessage('You left the squad.');
      setTimeout(() => setToastMessage(null), 2500);
    }
  };

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportReason.trim()) return;
    setReportModalOpen(false);
    setReportReason('');
    setReportTargetUser(null);
    setToastMessage('Report submitted to app administrators for review.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-[#F5F5F7] flex flex-col justify-between">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 pt-24 pb-16 space-y-8 w-full">
        {/* Toast alert */}
        {toastMessage && (
          <div className="fixed top-20 right-4 z-50 p-4 rounded-xl bg-[#3DDC97] text-[#0B0B0F] font-bold text-xs shadow-2xl animate-in slide-in-from-top duration-200">
            {toastMessage}
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-widest text-[#3DDC97]">
              SQUAD ACCOUNTABILITY (3-10 MEMBERS)
            </div>
            <h1 className="font-heading text-3xl sm:text-5xl uppercase tracking-wider text-white">
              DISCIPLINE <span className="text-[#3DDC97]">SQUADS</span>
            </h1>
            <p className="text-sm text-[#A0A0AB]">
              Push each other daily. Completion status only—zero chat noise, zero shaming language.
            </p>
          </div>

          {!inSquad && (
            <div className="flex gap-3">
              <button
                onClick={() => setJoinModalOpen(true)}
                className="btn-primary text-xs px-5 py-2.5"
              >
                <UserPlus className="w-4 h-4" />
                <span>Join with Invite Code</span>
              </button>
            </div>
          )}
        </div>

        {inSquad ? (
          /* Active Squad Container */
          <div className="space-y-6">
            {/* Squad Info Card */}
            <div className="glass-card p-6 sm:p-8 space-y-6 border-[#2A2A35] shadow-cardGlow">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2A2A35] pb-6">
                <div>
                  <span className="text-xs font-semibold text-[#3DDC97] uppercase tracking-wider">
                    ● ACTIVE SQUAD
                  </span>
                  <h2 className="font-heading text-3xl uppercase tracking-wider text-white mt-1">
                    ALPHA DISCIPLINE SQUAD
                  </h2>
                  <p className="text-xs text-[#A0A0AB] mt-1">Winter Arc • {members.length}/10 Members</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="bg-[#0B0B0F] px-4 py-2 rounded-xl border border-[#2A2A35] flex items-center gap-2">
                    <span className="text-xs text-[#A0A0AB]">Code:</span>
                    <span className="font-mono text-sm font-bold text-white">{inviteCode}</span>
                    <button
                      onClick={copyInviteCode}
                      className="p-1 text-[#A0A0AB] hover:text-[#FF6A1A] transition-colors"
                      title="Copy Invite Code"
                    >
                      {codeCopied ? <Check className="w-4 h-4 text-[#3DDC97]" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>

                  <button
                    onClick={handleLeaveSquad}
                    className="p-2.5 rounded-xl border border-[#2A2A35] text-[#FF5A5F] hover:bg-[#FF5A5F]/10 transition-colors"
                    title="Leave Squad"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Squad Rules Privacy Note */}
              <div className="p-4 rounded-xl bg-[#0B0B0F] border border-[#2A2A35] flex items-start gap-3 text-xs text-[#A0A0AB]">
                <ShieldCheck className="w-5 h-5 text-[#3DDC97] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white">Squad Privacy Protection: </strong>
                  You can see whether fellow members completed their target today. Private journal notes and individual task details are strictly hidden.
                </div>
              </div>

              {/* Members List */}
              <div className="space-y-4">
                <h3 className="font-heading text-xl uppercase tracking-wider text-white">
                  DAILY COMPLETION STATUS ({getLocalDate()})
                </h3>

                <div className="space-y-3">
                  {members.map((m) => (
                    <div
                      key={m.id}
                      className="p-4 rounded-xl bg-[#1C1C24] border border-[#2A2A35] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#2A2A35] flex items-center justify-center font-bold text-sm text-white border border-[#FF6A1A]/30">
                          {m.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-semibold text-sm text-white flex items-center gap-2">
                            <span>{m.name}</span>
                            <span className="text-xs font-mono text-[#FFB347]">🔥 {m.streak}d</span>
                          </div>

                          <div className="flex items-center gap-2 mt-0.5">
                            {m.isRestDay ? (
                              <span className="text-xs text-[#38BDF8] font-medium flex items-center gap-1">
                                <ShieldCheck className="w-3.5 h-3.5" /> Rest Day
                              </span>
                            ) : m.isComplete ? (
                              <span className="text-xs text-[#3DDC97] font-semibold flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Completed Today
                              </span>
                            ) : (
                              <span className="text-xs text-[#A0A0AB] flex items-center gap-1">
                                <XCircle className="w-3.5 h-3.5 text-[#FF5A5F]" /> In Progress
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Reactions & Actions */}
                      <div className="flex items-center gap-2">
                        {/* Received reaction count badges */}
                        <div className="flex items-center gap-1 mr-2">
                          {Object.entries(m.reactionsReceived).map(([emoji, count]) => (
                            <span key={emoji} className="text-xs bg-[#0B0B0F] px-2 py-1 rounded-full border border-[#2A2A35] text-white">
                              {emoji} {count}
                            </span>
                          ))}
                        </div>

                        {/* Reaction Trigger Buttons */}
                        {['🔥', '💪', '👏', '⚡'].map((emoji) => (
                          <button
                            key={emoji}
                            onClick={() => handleSendReaction(m.id, emoji)}
                            className="p-2 rounded-xl bg-[#0B0B0F] hover:bg-[#FF6A1A]/20 border border-[#2A2A35] text-sm hover:scale-110 transition-transform"
                            title={`Send ${emoji} reaction`}
                          >
                            {emoji}
                          </button>
                        ))}

                        <button
                          onClick={() => {
                            setReportTargetUser(m.name);
                            setReportModalOpen(true);
                          }}
                          className="p-2 rounded-xl text-[#A0A0AB] hover:text-[#FF5A5F] hover:bg-[#FF5A5F]/10 transition-colors ml-1"
                          title="Report Member Violation"
                        >
                          <Flag className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Empty Squad State */
          <div className="glass-card p-12 text-center space-y-6 max-w-xl mx-auto border-[#2A2A35]">
            <div className="w-16 h-16 rounded-full bg-[#FF6A1A]/10 border border-[#FF6A1A]/30 flex items-center justify-center text-[#FF6A1A] mx-auto">
              <Users className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="font-heading text-2xl uppercase tracking-wider text-white">
                YOU ARE NOT IN A SQUAD
              </h2>
              <p className="text-xs text-[#A0A0AB] leading-relaxed">
                Squads keep you accountable during your seasonal challenge. Join an existing squad with an invite code or create a new squad.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button onClick={() => setJoinModalOpen(true)} className="btn-primary text-xs px-6 py-3 w-full sm:w-auto">
                <UserPlus className="w-4 h-4" />
                <span>Join Squad with Code</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Join Squad Modal */}
      {joinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#14141A] border border-[#2A2A35] rounded-2xl max-w-md w-full p-6 space-y-6 relative">
            <div className="flex items-center justify-between border-b border-[#2A2A35] pb-4">
              <h3 className="font-heading text-xl uppercase tracking-wider text-white">
                JOIN A DISCIPLINE SQUAD
              </h3>
              <button onClick={() => setJoinModalOpen(false)} className="p-2 rounded-full text-[#A0A0AB] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleJoinSquad} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#A0A0AB] uppercase tracking-wider mb-2">
                  Enter 6-Digit Squad Invite Code
                </label>
                <input
                  type="text"
                  required
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                  placeholder="e.g. ALPHA75"
                  className="w-full bg-[#0B0B0F] border border-[#2A2A35] rounded-xl px-4 py-3 text-sm font-mono text-white text-center tracking-widest focus:outline-none focus:border-[#3DDC97]"
                />
              </div>

              <button type="submit" className="btn-primary w-full text-xs py-3">
                Join Squad Now
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Report Member Modal */}
      {reportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#14141A] border border-[#2A2A35] rounded-2xl max-w-md w-full p-6 space-y-6 relative">
            <div className="flex items-center justify-between border-b border-[#2A2A35] pb-4">
              <h3 className="font-heading text-xl uppercase tracking-wider text-white">
                REPORT VIOLATION
              </h3>
              <button onClick={() => setReportModalOpen(false)} className="p-2 rounded-full text-[#A0A0AB] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReport} className="space-y-4">
              <p className="text-xs text-[#A0A0AB]">
                Target: <strong className="text-white">{reportTargetUser || 'Squad Member'}</strong>
              </p>

              <div>
                <label className="block text-xs font-semibold text-[#A0A0AB] uppercase tracking-wider mb-2">
                  Reason for Report
                </label>
                <textarea
                  required
                  rows={4}
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value.substring(0, 500))}
                  placeholder="Describe inappropriate squad name, abuse, or violation..."
                  className="w-full bg-[#0B0B0F] border border-[#2A2A35] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#FF5A5F]"
                />
              </div>

              <button type="submit" className="w-full py-3 rounded-full bg-[#FF5A5F] text-white font-bold text-xs hover:bg-[#FF5A5F]/90 transition-colors">
                Submit Report to Admin
              </button>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
