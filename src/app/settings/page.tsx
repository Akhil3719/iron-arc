'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import {
  User,
  Bell,
  Clock,
  Globe,
  Download,
  Trash2,
  ShieldCheck,
  Check,
  AlertCircle,
  Moon,
} from 'lucide-react';
import { Language, getTranslation } from '@/lib/i18n';

export default function SettingsPage() {
  const [lang, setLang] = useState<Language>('en');
  const [profile, setProfile] = useState({
    display_name: 'Warrior',
    goal: 'discipline',
    diet_pref: 'veg',
    wake_target: '05:00',
    sleep_target: '22:00',
    timezone: 'Asia/Kolkata',
    reminder_time: '20:00',
    quiet_start: '22:00',
    quiet_end: '06:00',
  });

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const savedProf = localStorage.getItem('ironarc_profile');
    if (savedProf) {
      try {
        setProfile((prev) => ({ ...prev, ...JSON.parse(savedProf) }));
      } catch (e) {}
    }
  }, []);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('ironarc_profile', JSON.stringify(profile));
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleExportData = () => {
    // Generate JSON data export matching export_my_data RPC structure
    const exportPayload = {
      exported_at: new Date().toISOString(),
      dpdp_act_compliant: true,
      profile: profile,
      checkins: JSON.parse(localStorage.getItem(`ironarc_checkins_${new Date().toISOString().split('T')[0]}`) || '{}'),
      private_notes: localStorage.getItem(`ironarc_note_${new Date().toISOString().split('T')[0]}`) || '',
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `ironarc_my_data_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setToastMessage('User data exported as JSON file successfully!');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDeleteAccount = () => {
    if (confirm('WARNING: Are you sure you want to delete your account? This action permanently removes your personal profile and check-in history.')) {
      localStorage.clear();
      alert('Account and personal data deleted successfully.');
      window.location.href = '/';
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-[#F5F5F7] flex flex-col justify-between">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 pt-24 pb-16 space-y-8 w-full">
        {/* Toast */}
        {toastMessage && (
          <div className="fixed top-20 right-4 z-50 p-4 rounded-xl bg-[#3DDC97] text-[#0B0B0F] font-bold text-xs shadow-2xl">
            {toastMessage}
          </div>
        )}

        {/* Header */}
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-widest text-[#FF6A1A]">
            USER PREFERENCES & PRIVACY
          </div>
          <h1 className="font-heading text-3xl sm:text-5xl uppercase tracking-wider text-white">
            SETTINGS & <span className="text-[#FF6A1A]">PRIVACY</span>
          </h1>
          <p className="text-sm text-[#A0A0AB]">
            Configure your routine timings, quiet hours, language, data export, and DPDP account deletion.
          </p>
        </div>

        {/* Profile & Routine Timings Form */}
        <form onSubmit={handleSaveProfile} className="glass-card p-6 sm:p-8 space-y-6 border-[#2A2A35]">
          <div className="flex items-center gap-2 border-b border-[#2A2A35] pb-4">
            <User className="w-5 h-5 text-[#FF6A1A]" />
            <h2 className="font-heading text-xl uppercase tracking-wider text-white">
              PROFILE & ROUTINE TIMINGS
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#A0A0AB] uppercase tracking-wider mb-2">
                Display Name
              </label>
              <input
                type="text"
                required
                value={profile.display_name}
                onChange={(e) => setProfile({ ...profile, display_name: e.target.value })}
                className="w-full bg-[#0B0B0F] border border-[#2A2A35] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF6A1A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A0A0AB] uppercase tracking-wider mb-2">
                Timezone
              </label>
              <select
                value={profile.timezone}
                onChange={(e) => setProfile({ ...profile, timezone: e.target.value })}
                className="w-full bg-[#0B0B0F] border border-[#2A2A35] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF6A1A]"
              >
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="UTC">UTC (Universal)</option>
                <option value="America/New_York">America/New_York (EST)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A0A0AB] uppercase tracking-wider mb-2">
                Wake Target
              </label>
              <input
                type="time"
                value={profile.wake_target}
                onChange={(e) => setProfile({ ...profile, wake_target: e.target.value })}
                className="w-full bg-[#0B0B0F] border border-[#2A2A35] rounded-xl px-4 py-3 text-sm font-mono text-white text-center focus:outline-none focus:border-[#FF6A1A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A0A0AB] uppercase tracking-wider mb-2">
                Sleep Target
              </label>
              <input
                type="time"
                value={profile.sleep_target}
                onChange={(e) => setProfile({ ...profile, sleep_target: e.target.value })}
                className="w-full bg-[#0B0B0F] border border-[#2A2A35] rounded-xl px-4 py-3 text-sm font-mono text-white text-center focus:outline-none focus:border-[#FF6A1A]"
              />
            </div>
          </div>

          {/* Quiet Hours & Reminders */}
          <div className="pt-4 border-t border-[#2A2A35] space-y-4">
            <div className="flex items-center gap-2">
              <Moon className="w-4 h-4 text-[#818CF8]" />
              <h3 className="font-heading text-base uppercase tracking-wider text-white">
                NOTIFICATION & QUIET HOURS
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#A0A0AB] uppercase tracking-wider mb-2">
                  Reminder Time
                </label>
                <input
                  type="time"
                  value={profile.reminder_time}
                  onChange={(e) => setProfile({ ...profile, reminder_time: e.target.value })}
                  className="w-full bg-[#0B0B0F] border border-[#2A2A35] rounded-xl p-2.5 text-xs font-mono text-white text-center"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A0AB] uppercase tracking-wider mb-2">
                  Quiet Start
                </label>
                <input
                  type="time"
                  value={profile.quiet_start}
                  onChange={(e) => setProfile({ ...profile, quiet_start: e.target.value })}
                  className="w-full bg-[#0B0B0F] border border-[#2A2A35] rounded-xl p-2.5 text-xs font-mono text-white text-center"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A0AB] uppercase tracking-wider mb-2">
                  Quiet End
                </label>
                <input
                  type="time"
                  value={profile.quiet_end}
                  onChange={(e) => setProfile({ ...profile, quiet_end: e.target.value })}
                  className="w-full bg-[#0B0B0F] border border-[#2A2A35] rounded-xl p-2.5 text-xs font-mono text-white text-center"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button type="submit" className="btn-primary text-xs px-8 py-3">
              <span>{savedSuccess ? 'Settings Saved!' : 'Save Changes'}</span>
            </button>
          </div>
        </form>

        {/* Data Export & Account Deletion (DPDP Act Compliance) */}
        <div className="glass-card p-6 sm:p-8 space-y-6 border-[#2A2A35]">
          <div className="flex items-center gap-2 border-b border-[#2A2A35] pb-4">
            <ShieldCheck className="w-5 h-5 text-[#3DDC97]" />
            <h2 className="font-heading text-xl uppercase tracking-wider text-white">
              DATA PRIVACY & COMPLIANCE (DPDP ACT)
            </h2>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[#0B0B0F] border border-[#2A2A35] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-sm text-white">Export Complete Personal Data</h3>
                <p className="text-xs text-[#A0A0AB]">Download your profile, daily check-in history, and private notes as JSON.</p>
              </div>

              <button
                onClick={handleExportData}
                className="btn-secondary text-xs px-5 py-2.5 shrink-0"
              >
                <Download className="w-4 h-4 text-[#3DDC97]" />
                <span>Export My Data (JSON)</span>
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#FF5A5F]/10 border border-[#FF5A5F]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-sm text-[#FF5A5F]">Delete Account & Personal Data</h3>
                <p className="text-xs text-[#A0A0AB]">Permanently delete your profile and check-in history within the request flow.</p>
              </div>

              <button
                onClick={handleDeleteAccount}
                className="px-5 py-2.5 rounded-full bg-[#FF5A5F] text-white font-bold text-xs hover:bg-[#FF5A5F]/90 transition-colors shrink-0"
              >
                <Trash2 className="w-4 h-4 inline mr-1" />
                <span>Delete My Account</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
