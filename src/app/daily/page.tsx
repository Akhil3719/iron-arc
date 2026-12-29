'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame,
  CheckCircle2,
  Circle,
  Wifi,
  WifiOff,
  RefreshCw,
  Utensils,
  Moon,
  Sun,
  Dumbbell,
  Droplet,
  Brain,
  PhoneOff,
  ShieldCheck,
  AlertCircle,
  Award,
} from 'lucide-react';
import { getLocalDate, isRestDay, checkSleepDuration } from '@/lib/dateUtils';
import { addEventToOutbox } from '@/lib/outbox';
import { MealIdeasModal } from '@/components/MealIdeasModal';
import { RankEmblem } from '@/components/RankEmblems';
import confetti from 'canvas-confetti';

interface DailyTask {
  id: string;
  key: string;
  title_en: string;
  title_hi: string;
  category: 'wake' | 'workout' | 'meal' | 'water' | 'deep_work' | 'phone_free' | 'sleep';
  xp: number;
  is_required: boolean;
  is_done: boolean;
}

export default function DailyPlanPage() {
  const [profile, setProfile] = useState<any>({
    display_name: 'Warrior',
    goal: 'discipline',
    wake_target: '05:00',
    sleep_target: '22:00',
    diet_pref: 'veg',
    timezone: 'Asia/Kolkata',
  });

  const [todayDate, setTodayDate] = useState<string>('');
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'offline'>('synced');
  const [isMealModalOpen, setIsMealModalOpen] = useState(false);
  const [currentStreak, setCurrentStreak] = useState(14);
  const [totalXp, setTotalXp] = useState(140);
  const [restDayActive, setRestDayActive] = useState(false);

  useEffect(() => {
    // Read user profile synchronously into local variable so initial tasks & timezone match saved settings
    let activeProfile = {
      display_name: 'Warrior',
      goal: 'discipline',
      wake_target: '05:00',
      sleep_target: '22:00',
      diet_pref: 'veg',
      timezone: 'Asia/Kolkata',
    };
    const savedProf = localStorage.getItem('ironarc_profile');
    if (savedProf) {
      try {
        activeProfile = { ...activeProfile, ...JSON.parse(savedProf) };
        setProfile(activeProfile);
      } catch (e) {}
    }

    const tz = activeProfile.timezone || 'Asia/Kolkata';
    const localDate = getLocalDate(tz);
    setTodayDate(localDate);

    // Check rest day (0 = Sunday)
    setRestDayActive(isRestDay(localDate, 0));

    // Initialize default daily tasks
    const initialTasks: DailyTask[] = [
      { id: 'task-1', key: 'wake_target', title_en: `Wake up at ${activeProfile.wake_target || '05:00'} AM`, title_hi: 'सुबह ५ बजे उठें', category: 'wake', xp: 15, is_required: true, is_done: true },
      { id: 'task-2', key: 'workout', title_en: '45 Min Physical Workout', title_hi: '४५ मिनट वर्कआउट', category: 'workout', xp: 25, is_required: true, is_done: true },
      { id: 'task-3', key: 'meal', title_en: 'Healthy Whole Food Meal', title_hi: 'पौष्टिक भारतीय भोजन', category: 'meal', xp: 15, is_required: true, is_done: false },
      { id: 'task-4', key: 'water', title_en: '3 Liters Water Hydration', title_hi: '३ लीटर पानी', category: 'water', xp: 10, is_required: true, is_done: true },
      { id: 'task-5', key: 'deep_work', title_en: '2 Hours Deep Work / Study Block', title_hi: '२ घंटे डीप वर्क', category: 'deep_work', xp: 25, is_required: true, is_done: false },
      { id: 'task-6', key: 'phone_free', title_en: '1 Hour Phone-Free Before Bed', title_hi: 'सोने से पहले फ़ोन मुक्त समय', category: 'phone_free', xp: 10, is_required: true, is_done: false },
      { id: 'task-7', key: 'sleep_target', title_en: `Sleep Target at ${activeProfile.sleep_target || '22:00'}`, title_hi: 'समय पर सोएं', category: 'sleep', xp: 15, is_required: true, is_done: false },
    ];

    // Load saved daily completion state from localStorage if available
    const savedStateKey = `ironarc_checkins_${localDate}`;
    const savedCheckins = localStorage.getItem(savedStateKey);
    if (savedCheckins) {
      try {
        const doneMap: Record<string, boolean> = JSON.parse(savedCheckins);
        setTasks(initialTasks.map(t => ({ ...t, is_done: !!doneMap[t.id] })));
      } catch (e) {
        setTasks(initialTasks);
      }
    } else {
      setTasks(initialTasks);
    }

    // Handle online/offline event listeners
    const handleOnline = () => setSyncStatus('synced');
    const handleOffline = () => setSyncStatus('offline');

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if (!navigator.onLine) setSyncStatus('offline');

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'wake': return <Sun className="w-5 h-5 text-[#FFC247]" />;
      case 'workout': return <Dumbbell className="w-5 h-5 text-[#FF6A1A]" />;
      case 'meal': return <Utensils className="w-5 h-5 text-[#3DDC97]" />;
      case 'water': return <Droplet className="w-5 h-5 text-[#38BDF8]" />;
      case 'deep_work': return <Brain className="w-5 h-5 text-[#A855F7]" />;
      case 'phone_free': return <PhoneOff className="w-5 h-5 text-[#F43F5E]" />;
      case 'sleep': return <Moon className="w-5 h-5 text-[#818CF8]" />;
      default: return <CheckCircle2 className="w-5 h-5 text-[#FF6A1A]" />;
    }
  };

  // Toggle Task Check-in (Optimistic UI)
  const toggleTaskCheckin = async (taskId: string) => {
    const updatedTasks = tasks.map((t) => {
      if (t.id === taskId) {
        const newDone = !t.is_done;
        return { ...t, is_done: newDone };
      }
      return t;
    });

    const targetTask = updatedTasks.find(t => t.id === taskId);
    setTasks(updatedTasks);

    // Save state to local storage
    const doneMap: Record<string, boolean> = {};
    updatedTasks.forEach(t => { doneMap[t.id] = t.is_done; });
    localStorage.setItem(`ironarc_checkins_${todayDate}`, JSON.stringify(doneMap));

    // Calculate completed count
    const completedCount = updatedTasks.filter(t => t.is_done).length;
    const isDayCompleted = completedCount / updatedTasks.length >= 0.8;

    // Trigger celebratory confetti if day completes
    if (targetTask?.is_done && isDayCompleted) {
      try {
        confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      } catch (e) {}
    }

    // Enqueue event in IndexedDB Outbox
    setSyncStatus('syncing');
    try {
      const demoUserId = profile.id || 'demo-user-1';
      const demoEnrollmentId = 'demo-enrollment-1';
      const effectiveDate = todayDate || getLocalDate(profile.timezone || 'Asia/Kolkata');
      await addEventToOutbox(
        demoUserId,
        demoEnrollmentId,
        taskId,
        effectiveDate,
        targetTask?.is_done ? 'set_done' : 'set_undone'
      );

      setTimeout(() => {
        setSyncStatus(navigator.onLine ? 'synced' : 'offline');
      }, 500);
    } catch (err) {
      setSyncStatus('offline');
    }
  };

  const completedRequired = tasks.filter(t => t.is_done && t.is_required).length;
  const totalRequired = tasks.filter(t => t.is_required).length;
  const progressPct = totalRequired > 0 ? Math.round((completedRequired / totalRequired) * 100) : 0;
  const sleepCheck = checkSleepDuration(profile.wake_target, profile.sleep_target);

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-[#F5F5F7] pb-24">
      {/* Top Header Bar */}
      <header className="bg-[#14141A] border-b border-[#2A2A35] sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-accent-gradient flex items-center justify-center shadow-accentGlow">
              <Flame className="w-5 h-5 text-[#0B0B0F]" fill="#0B0B0F" />
            </div>
            <span className="font-heading text-lg uppercase tracking-wider text-white font-bold">
              DAILY <span className="text-[#FF6A1A]">PLAN</span>
            </span>
          </Link>

          {/* Sync & Streak Pills */}
          <div className="flex items-center gap-3">
            {/* Sync Badge */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0B0B0F] border border-[#2A2A35] text-xs">
              {syncStatus === 'synced' && (
                <>
                  <Wifi className="w-3.5 h-3.5 text-[#3DDC97]" />
                  <span className="text-[#3DDC97] font-semibold">Synced</span>
                </>
              )}
              {syncStatus === 'syncing' && (
                <>
                  <RefreshCw className="w-3.5 h-3.5 text-[#FFC247] animate-spin" />
                  <span className="text-[#FFC247] font-semibold">Syncing</span>
                </>
              )}
              {syncStatus === 'offline' && (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-[#FF5A5F]" />
                  <span className="text-[#FF5A5F] font-semibold">Offline</span>
                </>
              )}
            </div>

            {/* Streak Counter */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF6A1A]/10 border border-[#FF6A1A]/30 text-xs font-bold text-[#FF6A1A]">
              <Flame className="w-4 h-4" fill="#FF6A1A" />
              <span>{currentStreak} DAY STREAK</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-4 pt-6 space-y-6">
        {/* Rest Day Banner if active */}
        {restDayActive && (
          <div className="p-4 rounded-xl bg-[#3DDC97]/10 border border-[#3DDC97]/30 flex items-center justify-between text-xs text-[#3DDC97]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 shrink-0" />
              <span>
                <strong className="text-white">SUNDAY REST DAY:</strong> Tasks today are optional. Relax and recharge—your streak is safe!
              </span>
            </div>
          </div>
        )}

        {/* Hero Progress Header Card */}
        <div className="glass-card p-6 sm:p-8 space-y-6 relative overflow-hidden border-[#2A2A35] shadow-cardGlow">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#FF6A1A]">
                WINTER ARC • DAY 14 / 75
              </div>
              <h1 className="font-heading text-3xl sm:text-4xl uppercase tracking-wider text-white mt-1">
                TODAY’S <span className="text-[#FF6A1A]">EXECUTION</span>
              </h1>
              <p className="text-xs text-[#A0A0AB] mt-1 font-mono">{todayDate} • {profile.timezone || 'Asia/Kolkata'}</p>
            </div>

            {/* Progress Ring / Percentage */}
            <div className="flex items-center gap-4 bg-[#0B0B0F] p-4 rounded-2xl border border-[#2A2A35]">
              <div className="relative w-16 h-16 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-[#1C1C24]"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-[#FF6A1A] transition-all duration-500 ease-out"
                    strokeDasharray={`${progressPct}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <span className="absolute font-heading font-bold text-sm text-white">
                  {progressPct}%
                </span>
              </div>

              <div>
                <div className="text-sm font-bold text-white">
                  {completedRequired} of {totalRequired} Done
                </div>
                <div className="text-xs text-[#A0A0AB]">
                  {progressPct >= 80 ? '🔥 Day Complete Bonus Unlocked (+20 XP)' : 'Complete >=80% for day streak'}
                </div>
              </div>
            </div>
          </div>

          {/* User Rank Emblem & XP Progress Bar */}
          <div className="pt-4 border-t border-[#2A2A35] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <RankEmblem rank="recruit" size={42} />
              <div>
                <div className="text-xs font-heading uppercase text-white tracking-wider">RECRUIT RANK</div>
                <div className="text-xs text-[#FFB347] font-semibold">{totalXp} XP Earned</div>
              </div>
            </div>

            <button
              onClick={() => setIsMealModalOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#1C1C24] border border-[#2A2A35] text-xs font-semibold text-[#FF6A1A] hover:border-[#FF6A1A] transition-colors"
            >
              <Utensils className="w-4 h-4" />
              <span>Sample Indian Meal Ideas</span>
            </button>
          </div>
        </div>

        {/* Sleep Window Warning Card if <7h */}
        {sleepCheck.isUnderSevenHours && (
          <div className="p-4 rounded-xl bg-[#FFC247]/10 border border-[#FFC247]/30 flex items-start gap-3 text-xs text-[#FFC247]">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white">Sleep Window Alert: </strong>
              {sleepCheck.message} {sleepCheck.suggestion}
            </div>
          </div>
        )}

        {/* Task Checklist */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#A0A0AB] px-1">
            <span>Daily Checklist (1-Tap Check-in)</span>
            <span>XP Reward</span>
          </div>

          <div className="space-y-2">
            {tasks.map((task) => {
              const Icon = getCategoryIcon(task.category);
              return (
                <div
                  key={task.id}
                  onClick={() => toggleTaskCheckin(task.id)}
                  className={`p-4 rounded-xl border flex items-center justify-between transition-all cursor-pointer select-none ${
                    task.is_done
                      ? 'bg-[#14141A]/90 border-[#3DDC97]/40 shadow-sm'
                      : 'bg-[#14141A] border-[#2A2A35] hover:border-[#FF6A1A]/40'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Checkbox button */}
                    <div className="text-[#FF6A1A] transform transition-transform active:scale-125">
                      {task.is_done ? (
                        <CheckCircle2 className="w-6 h-6 text-[#3DDC97]" />
                      ) : (
                        <Circle className="w-6 h-6 text-[#2A2A35]" />
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-[#0B0B0F] border border-[#2A2A35]">
                        {Icon}
                      </div>
                      <div>
                        <div
                          className={`text-sm font-semibold transition-all ${
                            task.is_done ? 'line-through text-[#A0A0AB]' : 'text-white'
                          }`}
                        >
                          {task.title_en}
                        </div>
                        <div className="text-[11px] text-[#A0A0AB]">{task.title_hi}</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold font-mono text-[#FFB347]">+{task.xp} XP</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* Meal Ideas Modal */}
      <MealIdeasModal
        isOpen={isMealModalOpen}
        onClose={() => setIsMealModalOpen(false)}
        dietPref={profile.diet_pref}
      />
    </div>
  );
}
