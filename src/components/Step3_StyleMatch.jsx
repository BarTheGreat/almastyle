// Step3_StyleMatch.jsx - Intake step 2: pick a starting style (or a basic room to build from scratch)
import React from 'react';
import { useDorm } from '../context/DormContext';
import { DESIGN_THEMES } from '../data/themesData';
import { Sparkles, ArrowRight, Check } from 'lucide-react';

export default function Step3_StyleMatch() {
  const { selectedThemeId, setSelectedThemeId, setCurrentStep } = useDorm();

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 select-none">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold border border-indigo-500/20">
          <Sparkles className="w-3.5 h-3.5" />
          Step 2 of 3 • Your Style
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
          How do you want your room to feel?
        </h1>
        <p className="text-sm text-slate-400 max-w-xl mx-auto">
          Pick a starting look, or start from a basic room and build it your way. You can change everything in the studio.
        </p>
      </div>

      {/* Style grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {DESIGN_THEMES.filter(t => !t.hidden).map(theme => {
          const isSelected = theme.id === selectedThemeId;
          return (
            <button
              key={theme.id}
              onClick={() => setSelectedThemeId(theme.id)}
              className={`text-left rounded-3xl overflow-hidden border bg-slate-900 transition-all ${
                isSelected
                  ? 'border-[#E06B4A] ring-2 ring-[#E06B4A]/40 shadow-lg'
                  : 'border-[#EADFCF] hover:border-[#DDD0BC] hover:shadow-md'
              }`}
            >
              <div className="relative h-40 overflow-hidden">
                <img src={theme.previewImage} alt={theme.name} className="w-full h-full object-cover" />
                {theme.isBasic && (
                  <span className="absolute top-3 left-3 bg-[#1F2244] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Start from scratch
                  </span>
                )}
                {isSelected && (
                  <span className="absolute top-3 right-3 w-7 h-7 rounded-full bg-[#E06B4A] text-white flex items-center justify-center shadow">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </span>
                )}
              </div>
              <div className="p-4 space-y-2">
                <h3 className="font-bold text-sm text-slate-100">{theme.name}</h3>
                <div className="flex items-center gap-1.5">
                  {[theme.palette.beddingA, theme.palette.rugColor, theme.palette.accent, theme.palette.wood].map((c, i) => (
                    <span key={i} className="w-5 h-5 rounded-full border border-[#EADFCF]" style={{ backgroundColor: c }} />
                  ))}
                </div>
                <div className="flex flex-wrap gap-1">
                  {theme.moodKeywords.slice(0, 3).map(k => (
                    <span key={k} className="text-[10px] font-medium bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full">
                      {k}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-4">
        <button
          onClick={() => setCurrentStep(1)}
          className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-100 transition-colors"
        >
          Back
        </button>

        <button
          onClick={() => setCurrentStep(4)}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-2xl shadow-lg shadow-indigo-600/30 transition-all"
        >
          <span>Next: Budget</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
