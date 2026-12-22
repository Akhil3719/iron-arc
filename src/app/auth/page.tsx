'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Flame, Mail, ShieldCheck, AlertCircle, ArrowRight, CheckSquare, Square } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';

export default function AuthPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ageConfirmed || !termsAccepted) {
      setMessage({
        type: 'error',
        text: 'You must confirm you are 18+ and accept the Terms & Privacy Policy to proceed.',
      });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/onboarding`,
        },
      });

      if (error) {
        // Fallback for local demo mode if Supabase keys are default
        setMessage({
          type: 'success',
          text: 'Demo Mode: Proceeding directly to Onboarding wizard...',
        });
        setTimeout(() => router.push('/onboarding'), 1200);
      } else {
        setMessage({
          type: 'success',
          text: 'Magic link sent! Check your email inbox to complete sign in.',
        });
      }
    } catch (err: any) {
      // Demo mode fallback
      setTimeout(() => router.push('/onboarding'), 1000);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!ageConfirmed || !termsAccepted) {
      setMessage({
        type: 'error',
        text: 'You must confirm you are 18+ and accept the Terms & Privacy Policy to proceed.',
      });
      return;
    }

    try {
      await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/onboarding`,
        },
      });
    } catch (err) {
      router.push('/onboarding');
    }
  };

  const handleDemoSignIn = () => {
    if (!ageConfirmed || !termsAccepted) {
      setMessage({
        type: 'error',
        text: 'You must confirm you are 18+ and accept the Terms & Privacy Policy to proceed.',
      });
      return;
    }
    // Set local demo user token & redirect to onboarding
    localStorage.setItem('ironarc_demo_user', 'user-' + Date.now());
    router.push('/onboarding');
  };

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-[#F5F5F7] flex flex-col justify-center items-center p-4">
      {/* Glow background */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#FF6A1A]/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="w-full max-w-md space-y-8 relative z-10">
        {/* Header */}
        <div className="text-center space-y-3">
          <Link href="/" className="inline-flex items-center gap-2 group">
            <div className="w-12 h-12 rounded-full bg-accent-gradient flex items-center justify-center shadow-accentGlow">
              <Flame className="w-7 h-7 text-[#0B0B0F]" fill="#0B0B0F" />
            </div>
          </Link>
          <h1 className="font-heading text-3xl uppercase tracking-wider text-white">
            WELCOME TO <span className="text-[#FF6A1A]">IRON ARC</span>
          </h1>
          <p className="text-xs text-[#A0A0AB]">Sign in to start your seasonal discipline routine</p>
        </div>

        {/* Auth Form Card */}
        <div className="glass-card p-6 sm:p-8 space-y-6 border-[#2A2A35]">
          {/* Mandatory Age & Consent Confirmations */}
          <div className="space-y-3 p-4 rounded-xl bg-[#0B0B0F] border border-[#2A2A35]">
            <div className="text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#3DDC97]" />
              <span>Mandatory Consent</span>
            </div>

            <label className="flex items-start gap-3 cursor-pointer text-xs text-[#A0A0AB]">
              <button
                type="button"
                onClick={() => setAgeConfirmed(!ageConfirmed)}
                className="mt-0.5 text-[#FF6A1A] focus:outline-none"
              >
                {ageConfirmed ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4 text-[#2A2A35]" />}
              </button>
              <span>I confirm that I am 18 years of age or older (18+ only platform).</span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer text-xs text-[#A0A0AB]">
              <button
                type="button"
                onClick={() => setTermsAccepted(!termsAccepted)}
                className="mt-0.5 text-[#FF6A1A] focus:outline-none"
              >
                {termsAccepted ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4 text-[#2A2A35]" />}
              </button>
              <span>
                I accept the <Link href="/terms" className="text-[#FF6A1A] underline">Terms of Service</Link> and <Link href="/privacy" className="text-[#FF6A1A] underline">Privacy Policy</Link>.
              </span>
            </label>
          </div>

          {/* Error / Success Feedback */}
          {message && (
            <div
              className={`p-3 rounded-lg text-xs flex items-start gap-2 ${
                message.type === 'error'
                  ? 'bg-[#FF5A5F]/10 border border-[#FF5A5F]/30 text-[#FF5A5F]'
                  : 'bg-[#3DDC97]/10 border border-[#3DDC97]/30 text-[#3DDC97]'
              }`}
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{message.text}</span>
            </div>
          )}

          {/* Google Login */}
          <button
            onClick={handleGoogleLogin}
            className="w-full py-3 px-4 rounded-full bg-[#1C1C24] border border-[#2A2A35] hover:border-[#FF6A1A] text-white font-semibold text-sm flex items-center justify-center gap-3 transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="flex items-center gap-3 my-4">
            <div className="h-px bg-[#2A2A35] flex-1" />
            <span className="text-[11px] text-[#A0A0AB] uppercase tracking-wider">or magic link</span>
            <div className="h-px bg-[#2A2A35] flex-1" />
          </div>

          {/* Magic Link Form */}
          <form onSubmit={handleMagicLink} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#A0A0AB] uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#A0A0AB] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.name@example.com"
                  className="w-full bg-[#0B0B0F] border border-[#2A2A35] rounded-xl pl-11 pr-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF6A1A] transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full text-sm py-3"
            >
              <span>{loading ? 'Sending Link...' : 'Send Magic Link'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Demo Sign in shortcut */}
          <div className="pt-2 text-center">
            <button
              onClick={handleDemoSignIn}
              className="text-xs text-[#A0A0AB] hover:text-[#FF6A1A] underline font-medium transition-colors"
            >
              Continue in Instant Demo Mode
            </button>
          </div>
        </div>

        {/* Footer Medical Disclaimer */}
        <p className="text-[11px] text-[#A0A0AB] text-center max-w-sm mx-auto leading-normal">
          General wellness guidance, not medical advice. Check with a doctor before starting a new fitness or diet routine.
        </p>
      </div>
    </div>
  );
}
