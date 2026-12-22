import React from 'react';
import Link from 'next/link';
import { Flame, ShieldCheck, AlertCircle } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#070709] border-t border-[#2A2A35] text-[#A0A0AB] pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-accent-gradient flex items-center justify-center">
                <Flame className="w-5 h-5 text-[#0B0B0F]" fill="#0B0B0F" />
              </div>
              <span className="font-heading text-lg uppercase tracking-wider text-white font-bold">
                IRON <span className="text-[#FF6A1A]">ARC</span>
              </span>
            </div>
            <p className="text-sm text-[#A0A0AB] max-w-md leading-relaxed font-sans">
              Build unbreakable discipline through seasonal challenges, squad accountability, and daily routines. One day, one squad, one season at a time.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#A0A0AB] bg-[#14141A] px-3 py-1.5 rounded-md border border-[#2A2A35] w-fit">
              <ShieldCheck className="w-4 h-4 text-[#3DDC97]" />
              <span>18+ Adult Discipline Platform</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="font-heading uppercase tracking-wider text-white text-sm">Platform</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="#arcs" className="hover:text-[#FF6A1A] transition-colors">
                  Winter Arc & Seasonal Arcs
                </Link>
              </li>
              <li>
                <Link href="#squads" className="hover:text-[#FF6A1A] transition-colors">
                  Squad Accountability
                </Link>
              </li>
              <li>
                <Link href="#ranks" className="hover:text-[#FF6A1A] transition-colors">
                  Ranks & XP System
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#FF6A1A] transition-colors text-xs text-[#A0A0AB]">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Privacy */}
          <div className="space-y-3">
            <h4 className="font-heading uppercase tracking-wider text-white text-sm">Legal & Compliance</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/privacy" className="hover:text-[#FF6A1A] transition-colors">
                  Privacy Policy (DPDP Act)
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#FF6A1A] transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/settings" className="hover:text-[#FF6A1A] transition-colors">
                  Data Export & Account Deletion
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Mandated Safety & Medical Disclaimer Box */}
        <div className="bg-[#14141A] border border-[#2A2A35] rounded-xl p-4 mb-8 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#FFC247] shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed text-[#A0A0AB]">
            <strong className="text-white font-semibold">General Wellness Disclaimer: </strong>
            General wellness guidance, not medical advice. Check with a doctor before starting a new fitness or diet routine. This platform contains sample Indian meal suggestions and routine discipline templates for healthy adults aged 18+.
          </div>
        </div>

        {/* Copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between border-t border-[#2A2A35] pt-6 text-xs text-[#A0A0AB]">
          <p>© {new Date().getFullYear()} Iron Arc Discipline Platform. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Designed for peak human focus & daily momentum.</p>
        </div>
      </div>
    </footer>
  );
};
