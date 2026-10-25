// Header.jsx - Minimalist Navigation & Campus Context (Robinhood / Polymarket Style)
import React from 'react';
import { useDorm } from '../context/DormContext';
import { 
  Building2, 
  Users, 
  Palette, 
  DollarSign, 
  ShoppingBag, 
  Box, 
  ChevronRight,
  FileText
} from 'lucide-react';

const STEPS = [
  { id: 1, name: 'Room & Specs', icon: Building2 },
  { id: 2, name: 'Roommates', icon: Users },
  { id: 3, name: 'Style Match', icon: Palette },
  { id: 4, name: 'Inventory & Budget', icon: DollarSign },
  { id: 5, name: 'Sourcing List', icon: ShoppingBag },
  { id: 6, name: '3D Studio', icon: Box }
];

export default function Header() {
  const { 
    currentStep, 
    setCurrentStep, 
    activeUniversity, 
    activeHall, 
    roomNumber,
    roommates,
    remainingBudget,
    totalBudget,
    setExportModalOpen
  } = useDorm();

  return (
    <header className="h-14 bg-[#FFFFFF] border-b border-neutral-800 px-4 md:px-6 flex items-center justify-between z-30 select-none">
      {/* Brand & Room Info */}
      <div className="flex items-center gap-4">
        <div 
          onClick={() => setCurrentStep(1)}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <svg viewBox="0 0 100 100" className="w-8 h-8" aria-hidden="true">
            <polygon points="50,3 93,28 93,72 50,97 7,72 7,28" fill="#1F2244" />
            <polygon points="50,15 50,52 14,73 14,34" fill="#E06B4A" />
            <polygon points="50,15 86,34 86,73 50,52" fill="#F4A784" />
            <polygon points="50,52 86,73 50,94 14,73" fill="#F0E2CC" />
            <ellipse cx="50" cy="73" rx="16" ry="8" fill="#F1B84B" />
          </svg>
          <div className="flex items-baseline gap-2">
            <span className="font-display font-black text-xl tracking-tight leading-none">
              <span className="text-[#1F2244]">Alma</span><span className="text-[#E06B4A]">Style</span>
            </span>
            <span className="hidden 2xl:inline whitespace-nowrap text-[10px] font-mono bg-neutral-800 text-neutral-300 font-semibold px-1.5 py-0.2 rounded border border-neutral-700">
              Bentley • Miller 204
            </span>
          </div>
        </div>

        {/* Roommates Presence Pill */}
        <div className="hidden 2xl:flex whitespace-nowrap items-center gap-1.5 bg-[#FFFFFF] px-2.5 py-1 rounded-md border border-neutral-800 text-xs text-neutral-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span>{roommates.map(r => r.name.split(' ')[0]).join(' & ')}</span>
        </div>
      </div>

      {/* Stepper Navigation (Segmented pill style) */}
      <nav className="hidden lg:flex items-center gap-1 bg-[#FFFFFF] p-1 rounded-lg border border-neutral-800">
        {STEPS.map((step) => {
          const Icon = step.icon;
          const isActive = currentStep === step.id;
          const isPast = currentStep > step.id;

          return (
            <button
              key={step.id}
              onClick={() => setCurrentStep(step.id)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[#FBE3D9] text-[#C9573A] font-semibold shadow-sm'
                  : isPast
                  ? 'text-neutral-300 hover:text-slate-100'
                  : 'text-neutral-500 hover:text-neutral-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5 stroke-[1.75]" />
              <span>{step.name}</span>
            </button>
          );
        })}
      </nav>

      {/* Right Controls: Financial Ticker & 3D Studio CTA */}
      <div className="flex items-center gap-3">
        <div className="hidden xl:flex flex-col text-right whitespace-nowrap">
          <span className="text-[9px] text-neutral-500 uppercase font-semibold">Budget Cushion</span>
          <span className={`text-xs font-mono font-bold ${remainingBudget >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            ${remainingBudget.toFixed(0)} / ${totalBudget}
          </span>
        </div>

        <button
          onClick={() => setExportModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold border border-neutral-700 transition-colors shadow-sm"
          title="Export Move-In Blueprint"
        >
          <FileText className="w-3.5 h-3.5" />
          <span className="hidden sm:inline whitespace-nowrap">Export Plan</span>
        </button>

        {currentStep !== 6 && (
          <button
            onClick={() => setCurrentStep(6)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1F2244] hover:bg-[#2E3466] text-white text-xs font-bold rounded-lg transition-colors shadow-sm"
          >
            <Box className="w-3.5 h-3.5 stroke-[2.5]" />
            <span className="whitespace-nowrap">3D Studio</span>
          </button>
        )}
      </div>
    </header>
  );
}
