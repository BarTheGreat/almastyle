// Step3_StyleMatch.jsx - Gamified Roommate Style Alignment for Bentley Miller Hall Room 204
import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { useDorm } from '../context/DormContext';
import { DESIGN_THEMES } from '../data/themesData';
import { 
  Heart, 
  ThumbsUp, 
  X, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  Flame, 
  Layers, 
  Grid, 
  ChevronLeft, 
  ChevronRight,
  Compass,
  Sun,
  Maximize2,
  Thermometer,
  ShieldCheck,
  Building2,
  Check
} from 'lucide-react';

export default function Step3_StyleMatch() {
  const {
    selectedThemeId,
    setSelectedThemeId,
    roommateVotes,
    setRoommateVotes,
    roommates,
    setCurrentStep
  } = useDorm();

  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [displayMode, setDisplayMode] = useState('swipe'); // 'swipe' | 'grid'
  const [expandedFitTips, setExpandedFitTips] = useState(true);

  const currentCardTheme = DESIGN_THEMES[activeCardIndex] || DESIGN_THEMES[0];

  const handleVote = (userId, themeId, voteType) => {
    setRoommateVotes(prev => ({
      ...prev,
      [userId]: {
        ...prev[userId],
        [themeId]: voteType
      }
    }));

    // If both vote love, celebrate!
    const otherUserId = userId === 'user-1' ? 'user-2' : 'user-1';
    const otherVote = roommateVotes[otherUserId]?.[themeId];
    if (voteType === 'love' && (otherVote === 'love' || otherVote === 'like')) {
      setSelectedThemeId(themeId);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }

    // Auto advance card in swipe mode if not last
    if (displayMode === 'swipe' && activeCardIndex < DESIGN_THEMES.length - 1) {
      setTimeout(() => setActiveCardIndex(prev => prev + 1), 250);
    }
  };

  const getThemeAffinity = (themeId) => {
    const vote1 = roommateVotes['user-1']?.[themeId] || 'neutral';
    const vote2 = roommateVotes['user-2']?.[themeId] || 'neutral';

    let score = 50;
    if (vote1 === 'love') score += 25;
    if (vote1 === 'like') score += 15;
    if (vote1 === 'pass') score -= 30;

    if (vote2 === 'love') score += 25;
    if (vote2 === 'like') score += 15;
    if (vote2 === 'pass') score -= 30;

    return Math.max(10, Math.min(99, score));
  };

  const handleSelectTheme = (themeId) => {
    setSelectedThemeId(themeId);
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.6 }
    });
  };

  const selectedTheme = DESIGN_THEMES.find(t => t.id === selectedThemeId) || DESIGN_THEMES[0];
  const activeAffinity = getThemeAffinity(currentCardTheme.id);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 select-none">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold border border-indigo-500/20 shadow-sm">
          <Building2 className="w-3.5 h-3.5" />
          <span>Bentley University • Miller Hall Room 204</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
          Find your shared dorm aesthetic
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Every moodboard below is custom-calibrated for <strong>your 10'×12' Miller Hall single</strong>—balancing cool North-facing window daylight, university oak finishes, radiator clearance, and bed lofting heights.
        </p>
      </div>

      {/* Top Controls: Mode Switcher & Active Theme Banner */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/80 border border-[#EADFCF] rounded-3xl p-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-100">{selectedTheme.name}</span>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                Active ({getThemeAffinity(selectedTheme.id)}% Match)
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              {Object.entries(selectedTheme.palette).slice(0, 5).map(([k, hex]) => (
                <div key={k} style={{ backgroundColor: hex }} className="w-3.5 h-3.5 rounded-full border border-[#DDD0BC]" />
              ))}
              <span className="text-[10px] text-slate-400 ml-1 font-medium">Calibrated for Miller 204</span>
            </div>
          </div>
        </div>

        {/* View Toggle: Swipe Card Deck vs. Grid Matrix */}
        <div className="flex items-center bg-slate-950 p-1 rounded-2xl border border-[#EADFCF]">
          <button
            onClick={() => setDisplayMode('swipe')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              displayMode === 'swipe'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Swipe Deck
          </button>
          <button
            onClick={() => setDisplayMode('grid')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              displayMode === 'grid'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            All Moodboards ({DESIGN_THEMES.length})
          </button>
        </div>
      </div>

      {/* SWIPE CARD DECK MODE */}
      {displayMode === 'swipe' ? (
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Card Carousel Navigation */}
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold px-2">
            <span>Theme {activeCardIndex + 1} of {DESIGN_THEMES.length}</span>
            <div className="flex items-center gap-1">
              <button
                disabled={activeCardIndex === 0}
                onClick={() => setActiveCardIndex(prev => Math.max(0, prev - 1))}
                className="p-1.5 rounded-lg bg-slate-900 border border-[#EADFCF] disabled:opacity-30 hover:bg-slate-800 text-slate-100 transition-colors"
                title="Previous Theme"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={activeCardIndex === DESIGN_THEMES.length - 1}
                onClick={() => setActiveCardIndex(prev => Math.min(DESIGN_THEMES.length - 1, prev + 1))}
                className="p-1.5 rounded-lg bg-slate-900 border border-[#EADFCF] disabled:opacity-30 hover:bg-slate-800 text-slate-100 transition-colors"
                title="Next Theme"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Gamified Main Card */}
          <div className="relative bg-slate-900 border border-[#EADFCF] rounded-3xl overflow-hidden shadow-2xl transition-all duration-300">
            {/* Card Image */}
            <div className="relative h-80 overflow-hidden group">
              <img
                src={currentCardTheme.previewImage}
                alt={currentCardTheme.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-1.5">
                <span className="bg-slate-900/90 backdrop-blur-md text-slate-100 text-xs font-bold px-3 py-1 rounded-full border border-[#EADFCF] shadow">
                  {currentCardTheme.badge}
                </span>
                <span className="bg-indigo-950/80 backdrop-blur-md text-indigo-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-indigo-500/30 w-fit">
                  Miller Hall 204 Layout
                </span>
              </div>

              {/* Match Affinity Meter */}
              <div className="absolute top-4 right-4 bg-emerald-500/95 backdrop-blur-md text-white text-xs font-black px-3 py-1.5 rounded-full shadow-xl flex items-center gap-1.5">
                <Flame className="w-4 h-4 fill-white" />
                <span>{activeAffinity}% Match</span>
              </div>

              <div className="absolute bottom-4 left-5 right-5">
                <h3 className="text-2xl font-black text-slate-100">{currentCardTheme.name}</h3>
                <p className="text-xs text-indigo-200 mt-1 line-clamp-1">{currentCardTheme.tagline}</p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {currentCardTheme.moodKeywords.map(tag => (
                    <span key={tag} className="text-[10px] text-slate-200 bg-white/80 backdrop-blur-sm px-2 py-0.5 rounded-md border border-[#EADFCF]">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Content & Optimization Details */}
            <div className="p-5 space-y-5 bg-slate-900">
              {/* Theme Description */}
              <p className="text-xs text-slate-300 leading-relaxed">
                {currentCardTheme.description}
              </p>

              {/* Miller Hall 204 Architectural Quirk Optimization Grid */}
              <div className="bg-slate-950/80 rounded-2xl border border-indigo-500/20 p-4 space-y-3.5">
                <div className="flex items-center justify-between border-b border-[#EADFCF] pb-2.5">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-extrabold text-slate-100 tracking-wide uppercase">
                      Miller Hall Room 204 Physical Fit
                    </span>
                  </div>
                  <span className="text-[10px] text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-500/20">
                    10' × 12' Single Footprint
                  </span>
                </div>

                {/* 5 Physical Quirk Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {/* North Window Daylight */}
                  <div className="bg-slate-900/90 p-2.5 rounded-xl border border-[#EADFCF] space-y-1">
                    <div className="flex items-center gap-1.5 text-amber-300 font-bold text-[11px]">
                      <Sun className="w-3.5 h-3.5" />
                      <span>North Window Daylight</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      {currentCardTheme.millerOptimization?.daylightStrategy}
                    </p>
                  </div>

                  {/* 12'x16' Footprint & Circulation */}
                  <div className="bg-slate-900/90 p-2.5 rounded-xl border border-[#EADFCF] space-y-1">
                    <div className="flex items-center gap-1.5 text-sky-300 font-bold text-[11px]">
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>10'×12' Single Footprint</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      {currentCardTheme.millerOptimization?.layoutFootprint}
                    </p>
                  </div>

                  {/* Oak Furniture Match */}
                  <div className="bg-slate-900/90 p-2.5 rounded-xl border border-[#EADFCF] space-y-1">
                    <div className="flex items-center gap-1.5 text-amber-200 font-bold text-[11px]">
                      <Layers className="w-3.5 h-3.5" />
                      <span>Bentley Oak Furniture Match</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      {currentCardTheme.millerOptimization?.oakFurnitureMatch}
                    </p>
                  </div>

                  {/* Radiator Under North Window */}
                  <div className="bg-slate-900/90 p-2.5 rounded-xl border border-[#EADFCF] space-y-1">
                    <div className="flex items-center gap-1.5 text-rose-300 font-bold text-[11px]">
                      <Thermometer className="w-3.5 h-3.5" />
                      <span>Under-Window Radiator Airflow</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      {currentCardTheme.millerOptimization?.radiatorSafety}
                    </p>
                  </div>
                </div>

                {/* Bed Lofting Clearance Highlight */}
                <div className="bg-slate-900/90 p-2.5 rounded-xl border border-[#EADFCF] flex items-start gap-2 text-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[11px] font-bold text-emerald-300 block">Bed Lofting & Vertical Clearance:</span>
                    <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                      {currentCardTheme.millerOptimization?.loftingClearance}
                    </p>
                  </div>
                </div>

                {/* Miller 204 Actionable Fit Tips */}
                {currentCardTheme.fitTips && (
                  <div className="pt-2 border-t border-[#EADFCF] space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Architectural Fit Tips for Room 204:
                    </span>
                    <div className="grid grid-cols-1 gap-1.5">
                      {currentCardTheme.fitTips.map((tip, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-[11px] text-slate-300">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{tip}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Two-Player Voting Panel (only when planning with a roommate) */}
              {roommates.length > 1 && (
              <div className="grid grid-cols-2 gap-3 bg-slate-950/70 p-3.5 rounded-2xl border border-[#EADFCF]">
                {/* Alex's Vote */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-300 block">Alex (You):</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleVote('user-1', currentCardTheme.id, 'pass')}
                      className={`p-2 rounded-xl border transition-all ${
                        roommateVotes['user-1']?.[currentCardTheme.id] === 'pass'
                          ? 'bg-red-600 text-white border-red-500 shadow'
                          : 'bg-slate-900 text-slate-400 hover:text-slate-100 border-[#EADFCF]'
                      }`}
                      title="Pass"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleVote('user-1', currentCardTheme.id, 'like')}
                      className={`p-2 rounded-xl border transition-all ${
                        roommateVotes['user-1']?.[currentCardTheme.id] === 'like'
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow'
                          : 'bg-slate-900 text-slate-400 hover:text-slate-100 border-[#EADFCF]'
                      }`}
                      title="Like"
                    >
                      <ThumbsUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleVote('user-1', currentCardTheme.id, 'love')}
                      className={`p-2 rounded-xl border transition-all ${
                        roommateVotes['user-1']?.[currentCardTheme.id] === 'love'
                          ? 'bg-pink-600 text-white border-pink-500 shadow'
                          : 'bg-slate-900 text-slate-400 hover:text-slate-100 border-[#EADFCF]'
                      }`}
                      title="Superlove"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                </div>

                {/* Jordan's Vote */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-300 block">Jordan:</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleVote('user-2', currentCardTheme.id, 'pass')}
                      className={`p-2 rounded-xl border transition-all ${
                        roommateVotes['user-2']?.[currentCardTheme.id] === 'pass'
                          ? 'bg-red-600 text-white border-red-500 shadow'
                          : 'bg-slate-900 text-slate-400 hover:text-slate-100 border-[#EADFCF]'
                      }`}
                      title="Pass"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleVote('user-2', currentCardTheme.id, 'like')}
                      className={`p-2 rounded-xl border transition-all ${
                        roommateVotes['user-2']?.[currentCardTheme.id] === 'like'
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow'
                          : 'bg-slate-900 text-slate-400 hover:text-slate-100 border-[#EADFCF]'
                      }`}
                      title="Like"
                    >
                      <ThumbsUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleVote('user-2', currentCardTheme.id, 'love')}
                      className={`p-2 rounded-xl border transition-all ${
                        roommateVotes['user-2']?.[currentCardTheme.id] === 'love'
                          ? 'bg-pink-600 text-white border-pink-500 shadow'
                          : 'bg-slate-900 text-slate-400 hover:text-slate-100 border-[#EADFCF]'
                      }`}
                      title="Superlove"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                </div>
              </div>
              )}

              {/* Set as Active Theme Button */}
              <button
                onClick={() => handleSelectTheme(currentCardTheme.id)}
                className={`w-full py-3.5 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  selectedThemeId === currentCardTheme.id
                    ? 'bg-emerald-600 text-white shadow-lg'
                    : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white'
                }`}
              >
                {selectedThemeId === currentCardTheme.id ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Active Theme Applied to Miller 204</span>
                  </>
                ) : (
                  <span>Apply {currentCardTheme.name} to 3D Room</span>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* GRID MODE: ALL MOODBOARDS TOGETHER */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {DESIGN_THEMES.map((theme) => {
            const isSelected = theme.id === selectedThemeId;
            const matchPercent = getThemeAffinity(theme.id);

            return (
              <div
                key={theme.id}
                className={`rounded-3xl border transition-all overflow-hidden flex flex-col justify-between ${
                  isSelected
                    ? 'bg-slate-900 border-indigo-500 ring-2 ring-indigo-500/40 shadow-xl'
                    : 'bg-slate-900/60 border-[#EADFCF] hover:border-[#DDD0BC]'
                }`}
              >
                <div className="relative h-48 overflow-hidden">
                  <img src={theme.previewImage} alt={theme.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                  <div className="absolute top-3 right-3 bg-emerald-500/90 text-slate-100 text-xs font-black px-2.5 py-1 rounded-full flex items-center gap-1 shadow">
                    <Flame className="w-3.5 h-3.5 fill-white" />
                    {matchPercent}%
                  </div>
                  <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-[10px] text-slate-100 font-semibold px-2 py-0.5 rounded-md border border-[#EADFCF]">
                    Miller 204 Ready
                  </div>
                  <div className="absolute bottom-3 left-4 right-4">
                    <h3 className="font-extrabold text-slate-100 text-base">{theme.name}</h3>
                    <p className="text-[11px] text-indigo-300 truncate">{theme.tagline}</p>
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">{theme.description}</p>

                  {/* Architecture quick badges */}
                  <div className="flex flex-wrap gap-1 pt-1">
                    <span className="text-[9px] bg-indigo-500/10 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/20">
                      North Daylight
                    </span>
                    <span className="text-[9px] bg-sky-500/10 text-sky-300 px-2 py-0.5 rounded border border-sky-500/20">
                      10'×12' Single
                    </span>
                    <span className="text-[9px] bg-amber-500/10 text-amber-300 px-2 py-0.5 rounded border border-amber-500/20">
                      Oak Matched
                    </span>
                    <span className="text-[9px] bg-rose-500/10 text-rose-300 px-2 py-0.5 rounded border border-rose-500/20">
                      Radiator Safe
                    </span>
                    <span className="text-[9px] bg-emerald-500/10 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/20">
                      Loft Clearance
                    </span>
                  </div>

                  <button
                    onClick={() => handleSelectTheme(theme.id)}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all ${
                      isSelected
                        ? 'bg-emerald-600 text-white shadow'
                        : 'bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white'
                    }`}
                  >
                    {isSelected ? 'Selected for Miller 204' : 'Choose Theme'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-4">
        <button
          onClick={() => setCurrentStep(1)}
          className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-100 transition-colors"
        >
          Back to Room
        </button>

        <button
          onClick={() => setCurrentStep(4)}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-2xl shadow-lg shadow-indigo-600/30 transition-all hover:scale-102"
        >
          <span>Continue to Inventory & Budget</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
