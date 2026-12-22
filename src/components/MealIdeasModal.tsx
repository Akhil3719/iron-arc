'use client';

import React, { useState } from 'react';
import { X, Utensils, AlertCircle, ShieldCheck } from 'lucide-react';

interface MealIdeasModalProps {
  isOpen: boolean;
  onClose: () => void;
  dietPref?: 'veg' | 'non_veg' | 'eggetarian';
}

export const MealIdeasModal: React.FC<MealIdeasModalProps> = ({
  isOpen,
  onClose,
  dietPref = 'veg',
}) => {
  const [activeTab, setActiveTab] = useState<'veg' | 'non_veg' | 'eggetarian'>(dietPref);

  if (!isOpen) return null;

  const mealIdeas = {
    veg: [
      {
        title: 'High-Protein Dal & Brown Rice / Roti',
        items: 'Toor dal or Moong dal with ghee tadka, 2 whole wheat rotis, fresh cucumber salad.',
        budget: 'Budget-friendly, high fiber',
      },
      {
        title: 'Paneer & Spinach (Palak Paneer) Curry',
        items: '150g fresh paneer cooked in spinach gravy, paired with multigrain roti.',
        budget: 'High calcium & protein',
      },
      {
        title: 'Sprouted Moong & Chana Salad',
        items: 'Steamed sprouts with chopped tomatoes, onion, lemon juice, roasted cumin, and coriander.',
        budget: 'Low cost, quick mid-day snack',
      },
      {
        title: 'Soya Chunks & Vegetable Pulao',
        items: 'Nutri soya chunks boiled and cooked with basmati rice, green peas, and carrots.',
        budget: 'Highest protein per rupee',
      },
    ],
    eggetarian: [
      {
        title: 'Classic Masala Egg Bhurji & Roti',
        items: '3 eggs scrambled with onions, tomatoes, green chillies, served with 2 rotis.',
        budget: 'Quick 10-minute high protein meal',
      },
      {
        title: 'Boiled Eggs & Sprouted Chana Bowl',
        items: '3 hard-boiled eggs with black chana salad, lemon, and chaat masala.',
        budget: 'High bio-available protein',
      },
      {
        title: 'Oats Egg Omelette',
        items: 'Powdered oats whisked with 2 whole eggs, chopped veggies, pan-cooked with ghee.',
        budget: 'Sustained morning energy',
      },
    ],
    non_veg: [
      {
        title: 'Homestyle Chicken Curry & Whole Wheat Roti',
        items: 'Chicken breast/thigh cooked in light onion-tomato gravy with minimum oil.',
        budget: 'Lean muscle recovery',
      },
      {
        title: 'Grilled Fish Tikka or Egg Curry',
        items: 'Lightly marinated fish baked or tawa-grilled, served with mint chutney and salad.',
        budget: 'Rich in Omega-3 fatty acids',
      },
      {
        title: 'Chicken & Vegetable Bowl',
        items: 'Boiled chicken breast, steamed broccoli, carrots, and sweet potato mash.',
        budget: 'Clean whole-food meal',
      },
    ],
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#14141A] border border-[#2A2A35] rounded-2xl max-w-xl w-full p-6 space-y-6 relative shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2A2A35] pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-[#FF6A1A]/10 text-[#FF6A1A]">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading text-xl uppercase tracking-wider text-white">
                SAMPLE INDIAN MEAL SUGGESTIONS
              </h3>
              <p className="text-xs text-[#A0A0AB]">General whole-food ideas • No crash diets</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#2A2A35] text-[#A0A0AB] hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Medical Disclaimer Banner */}
        <div className="bg-[#0B0B0F] border border-[#2A2A35] rounded-lg p-3 flex items-start gap-2.5 text-xs text-[#A0A0AB]">
          <AlertCircle className="w-4 h-4 text-[#FFC247] shrink-0 mt-0.5" />
          <span>
            <strong className="text-white">Note:</strong> General wellness guidance, not medical advice. Check with a doctor before starting a new fitness or diet routine.
          </span>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 bg-[#0B0B0F] p-1 rounded-xl border border-[#2A2A35]">
          <button
            onClick={() => setActiveTab('veg')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'veg'
                ? 'bg-[#FF6A1A] text-[#0B0B0F] shadow-md'
                : 'text-[#A0A0AB] hover:text-white'
            }`}
          >
            Vegetarian
          </button>
          <button
            onClick={() => setActiveTab('eggetarian')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'eggetarian'
                ? 'bg-[#FF6A1A] text-[#0B0B0F] shadow-md'
                : 'text-[#A0A0AB] hover:text-white'
            }`}
          >
            Eggetarian
          </button>
          <button
            onClick={() => setActiveTab('non_veg')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'non_veg'
                ? 'bg-[#FF6A1A] text-[#0B0B0F] shadow-md'
                : 'text-[#A0A0AB] hover:text-white'
            }`}
          >
            Non-Vegetarian
          </button>
        </div>

        {/* Meal List */}
        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
          {mealIdeas[activeTab].map((meal, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-[#1C1C24] border border-[#2A2A35] space-y-1.5">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-sm text-white">{meal.title}</h4>
                <span className="text-[10px] px-2 py-0.5 rounded bg-[#FF6A1A]/10 text-[#FF6A1A] font-medium border border-[#FF6A1A]/20">
                  {meal.budget}
                </span>
              </div>
              <p className="text-xs text-[#A0A0AB] leading-relaxed">{meal.items}</p>
            </div>
          ))}
        </div>

        {/* Footer info */}
        <div className="pt-2 text-center text-xs text-[#A0A0AB] border-t border-[#2A2A35]">
          Focus on consistency, hydration (3L+ daily), and whole foods over calorie tracking.
        </div>
      </div>
    </div>
  );
};
