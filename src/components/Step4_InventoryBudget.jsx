// Step4_InventoryBudget.jsx - Pre-Owned Inventory & Shared Budget Planner
import React, { useState } from 'react';
import { useDorm } from '../context/DormContext';
import { PRE_OWNED_OPTIONS } from '../data/catalogData';
import { 
  DollarSign, 
  Check, 
  Plus, 
  Sparkles, 
  ArrowRight, 
  AlertCircle, 
  PiggyBank, 
  ShoppingBag,
  PackageCheck,
  UserCheck
} from 'lucide-react';

export default function Step4_InventoryBudget() {
  const {
    preOwnedItems,
    setPreOwnedItems,
    totalBudget,
    setTotalBudget,
    totalSpent,
    remainingBudget,
    roommates,
    setCurrentStep
  } = useDorm();

  const [customItemName, setCustomItemName] = useState('');

  // Toggle or update ownership of pre-owned items
  const handleTogglePreOwned = (opt) => {
    const exists = preOwnedItems.find(i => i.id === opt.id);
    if (exists) {
      setPreOwnedItems(prev => prev.filter(i => i.id !== opt.id));
    } else {
      setPreOwnedItems(prev => [
        ...prev,
        { id: opt.id, name: opt.name, brings: true, ownerId: roommates[0]?.id || 'user-1' }
      ]);
    }
  };

  const handleUpdateOwner = (itemId, ownerId) => {
    setPreOwnedItems(prev =>
      prev.map(i => (i.id === itemId ? { ...i, ownerId } : i))
    );
  };

  const handleAddCustomPreOwned = (e) => {
    e.preventDefault();
    if (!customItemName.trim()) return;

    const newItem = {
      id: `custom-pre-${Date.now()}`,
      name: customItemName.trim(),
      brings: true,
      ownerId: roommates[0]?.id || 'user-1'
    };
    setPreOwnedItems(prev => [...prev, newItem]);
    setCustomItemName('');
  };

  // Calculate estimated money saved by bringing what you already have
  const estimatedSavings = preOwnedItems.length * 65;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 select-none">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold border border-indigo-500/20">
          <Sparkles className="w-3.5 h-3.5" />
          Step 4 • Existing Inventory & Budget Setup
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
          What do you already own & what's your budget?
        </h1>
        <p className="text-sm text-slate-400 max-w-xl mx-auto">
          Mark down appliances or bedding either of you already has from home so you don't double-buy. Then set a target budget to keep spending in check.
        </p>
      </div>

      {/* Budget Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Budget Card */}
        <div className="bg-slate-900/80 border border-[#EADFCF] rounded-3xl p-5 shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Your Budget</span>
            <DollarSign className="w-5 h-5 text-indigo-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-100">${totalBudget}</span>
            {roommates.length > 1 && (
              <span className="text-xs text-slate-400">
                (~${(totalBudget / Math.max(1, roommates.length)).toFixed(0)} / person)
              </span>
            )}
          </div>

          {/* Budget Slider */}
          <div className="mt-4">
            <input
              type="range"
              min="0"
              max="3000"
              step="50"
              value={totalBudget}
              onChange={(e) => setTotalBudget(Number(e.target.value))}
              className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>$0 Minimal</span>
              <span>$1,500 Standard</span>
              <span>$3,000 Deluxe</span>
            </div>
          </div>
        </div>

        {/* Estimated Savings from Pre-Owned */}
        <div className="bg-slate-900/80 border border-[#EADFCF] rounded-3xl p-5 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pre-Owned Savings</span>
            <PiggyBank className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-400">+${estimatedSavings}</span>
            <span className="text-xs text-emerald-500 font-semibold">saved!</span>
          </div>
          <p className="text-xs text-slate-400 mt-3">
            Bringing <strong>{preOwnedItems.length} items</strong> from home saved you both from duplicate purchases!
          </p>
        </div>

        {/* Remaining Budget Cushion */}
        <div className="bg-slate-900/80 border border-[#EADFCF] rounded-3xl p-5 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Remaining Buffer</span>
            <ShoppingBag className="w-5 h-5 text-indigo-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-3xl font-black ${remainingBudget >= 0 ? 'text-slate-100' : 'text-red-400'}`}>
              ${remainingBudget.toFixed(0)}
            </span>
            <span className="text-xs text-slate-400">
              of ${totalBudget} left
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-3">
            Estimated shopping list items currently total <strong>${totalSpent.toFixed(2)}</strong>.
          </p>
        </div>
      </div>

      {/* Pre-Owned Inventory Checklist */}
      <div className="bg-slate-900/70 border border-[#EADFCF] rounded-3xl p-6 backdrop-blur-xl shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EADFCF]">
          <div>
            <div className="flex items-center gap-2">
              <PackageCheck className="w-5 h-5 text-indigo-400" />
              <h3 className="font-bold text-slate-100 text-base">Prevent Duplicate Purchases</h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Select items one of you is already bringing to Miller Hall. We'll automatically remove them from your shopping list!
            </p>
          </div>

          {/* Add custom item form */}
          <form onSubmit={handleAddCustomPreOwned} className="flex items-center gap-2">
            <input
              type="text"
              value={customItemName}
              onChange={(e) => setCustomItemName(e.target.value)}
              placeholder="Add other item you have..."
              className="bg-slate-950 border border-[#EADFCF] rounded-xl px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-colors shadow"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Common Items Checkboxes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {PRE_OWNED_OPTIONS.map((opt) => {
            const owned = preOwnedItems.find(i => i.id === opt.id);
            const isChecked = !!owned;

            return (
              <div
                key={opt.id}
                className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between ${
                  isChecked
                    ? 'bg-indigo-600/10 border-indigo-500 text-slate-100 shadow-md'
                    : 'bg-slate-950/60 border-[#EADFCF] text-slate-300 hover:border-[#DDD0BC]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => handleTogglePreOwned(opt)}
                      className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${
                        isChecked
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'border-[#DDD0BC] bg-slate-900 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <div>
                      <span className="text-xs font-bold text-slate-100 block">{opt.name}</span>
                      <span className="text-[10px] text-slate-400">{opt.category}</span>
                    </div>
                  </div>
                </div>

                {/* If already owned, choose who is bringing it */}
                {isChecked && (
                  <div className="mt-3 pt-2.5 border-t border-[#EADFCF] flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-indigo-400" /> Brought by:
                    </span>
                    {roommates.length > 1 ? (
                    <select
                      value={owned.ownerId}
                      onChange={(e) => handleUpdateOwner(opt.id, e.target.value)}
                      className="bg-slate-900 border border-[#EADFCF] text-xs rounded-lg px-2 py-0.5 text-indigo-300 font-semibold focus:outline-none"
                    >
                      {roommates.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                    ) : (
                      <span className="text-xs font-semibold text-slate-300">You</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-4">
        <button
          onClick={() => setCurrentStep(3)}
          className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-100 transition-colors"
        >
          Back to Style Match
        </button>

        <button
          onClick={() => setCurrentStep(5)}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-2xl shadow-lg shadow-indigo-600/30 transition-all hover:scale-102"
        >
          <span>Continue to Smart Shopping List</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
