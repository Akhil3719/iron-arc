'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Flame, Shield, Compass, User, Globe, Menu, X, CheckSquare, Award, BarChart3, Settings } from 'lucide-react';
import { Language, translations } from '@/lib/i18n';

export const Navbar: React.FC = () => {
  const [lang, setLang] = useState<Language>('en');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const t = translations[lang];

  const toggleLang = () => {
    const nextLang = lang === 'en' ? 'hi' : 'en';
    setLang(nextLang);
    if (typeof window !== 'undefined') {
      document.documentElement.lang = nextLang;
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#0B0B0F]/90 backdrop-blur-md border-b border-[#2A2A35]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-full bg-accent-gradient flex items-center justify-center shadow-accentGlow transition-transform group-hover:scale-105">
            <Flame className="w-5 h-5 text-[#0B0B0F]" fill="#0B0B0F" />
          </div>
          <div className="flex flex-col">
            <span className="font-heading text-lg tracking-wider uppercase text-white font-bold">
              IRON <span className="text-[#FF6A1A]">ARC</span>
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-6 text-xs font-medium text-[#A0A0AB]">
          <Link href="/daily" className="hover:text-white transition-colors flex items-center gap-1.5">
            <CheckSquare className="w-3.5 h-3.5 text-[#FF6A1A]" />
            <span>{t.navDaily}</span>
          </Link>

          <Link href="/challenges" className="hover:text-white transition-colors flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-[#FFB347]" />
            <span>{t.navArcs}</span>
          </Link>

          <Link href="/squads" className="hover:text-white transition-colors flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-[#3DDC97]" />
            <span>{t.navSquads}</span>
          </Link>

          <Link href="/ranks" className="hover:text-white transition-colors flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-[#A855F7]" />
            <span>{t.navRanks}</span>
          </Link>

          <Link href="/progress" className="hover:text-white transition-colors flex items-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span>{t.navProgress}</span>
          </Link>

          <Link href="/settings" className="hover:text-white transition-colors flex items-center gap-1.5">
            <Settings className="w-3.5 h-3.5 text-[#F5F5F7]" />
            <span>{t.navSettings}</span>
          </Link>
        </nav>

        {/* Action Buttons */}
        <div className="hidden lg:flex items-center gap-3">
          <button
            onClick={toggleLang}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-full border border-[#2A2A35] text-[#A0A0AB] hover:border-[#FF6A1A] hover:text-white transition-all"
            aria-label="Toggle language"
          >
            <Globe className="w-3.5 h-3.5 text-[#FF6A1A]" />
            <span>{lang === 'en' ? 'EN / हिंदी' : 'हिंदी / EN'}</span>
          </button>

          <Link href="/auth" className="btn-secondary text-xs px-4 py-2">
            <span>{t.signIn}</span>
          </Link>

          <Link href="/onboarding" className="btn-primary text-xs px-4 py-2">
            <span>{t.joinChallenge}</span>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <div className="lg:hidden flex items-center gap-3">
          <button
            onClick={toggleLang}
            className="px-2.5 py-1 text-xs rounded-full border border-[#2A2A35] text-[#A0A0AB]"
          >
            {lang === 'en' ? 'हिंदी' : 'EN'}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#A0A0AB] hover:text-white focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#14141A] border-b border-[#2A2A35] px-4 pt-4 pb-6 space-y-3 animate-in slide-in-from-top duration-200 text-sm">
          <Link
            href="/daily"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-white hover:text-[#FF6A1A] py-1"
          >
            {t.navDaily}
          </Link>
          <Link
            href="/challenges"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-white hover:text-[#FF6A1A] py-1"
          >
            {t.navArcs}
          </Link>
          <Link
            href="/squads"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-white hover:text-[#FF6A1A] py-1"
          >
            {t.navSquads}
          </Link>
          <Link
            href="/ranks"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-white hover:text-[#FF6A1A] py-1"
          >
            {t.navRanks}
          </Link>
          <Link
            href="/progress"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-white hover:text-[#FF6A1A] py-1"
          >
            {t.navProgress}
          </Link>
          <Link
            href="/settings"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-white hover:text-[#FF6A1A] py-1"
          >
            {t.navSettings}
          </Link>

          <div className="pt-2 flex flex-col gap-2">
            <Link
              href="/auth"
              onClick={() => setMobileMenuOpen(false)}
              className="btn-secondary w-full text-center text-xs py-2.5"
            >
              {t.signIn}
            </Link>
            <Link
              href="/onboarding"
              onClick={() => setMobileMenuOpen(false)}
              className="btn-primary w-full text-center text-xs py-2.5"
            >
              {t.joinChallenge}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
