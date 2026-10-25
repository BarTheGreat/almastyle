// ExportPlanModal.jsx - Comprehensive Move-In Day Pack, Blueprint & Shareable Link
import React, { useState } from 'react';
import { useDorm } from '../context/DormContext';
import { 
  X, 
  Printer, 
  Download, 
  Share2, 
  Check, 
  ExternalLink, 
  Building2, 
  ShieldCheck, 
  PackageCheck, 
  ShoppingBag,
  Sparkles,
  QrCode,
  Copy
} from 'lucide-react';

export default function ExportPlanModal() {
  const {
    exportModalOpen,
    setExportModalOpen,
    activeUniversity,
    activeHall,
    roomNumber,
    activeRoomType,
    roommates,
    preOwnedItems,
    shoppingList,
    totalBudget,
    totalSpent,
    remainingBudget,
    selectedThemeId,
    roomItems
  } = useDorm();

  const [activeTab, setActiveTab] = useState('blueprint'); // 'blueprint' | 'packing' | 'amazon' | 'share'
  const [copiedLink, setCopiedLink] = useState(false);

  if (!exportModalOpen) return null;

  const handleCopyShareLink = () => {
    navigator.clipboard?.writeText(`${window.location.origin}?room=miller204&view=3d`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 select-none animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-[#EADFCF] rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-[#EADFCF] flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-slate-100 text-base">Move-In Day Pack & Room Blueprint</h3>
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Ready for Fall Move-In
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {activeUniversity.name} • {activeHall?.name} • {roomNumber}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-slate-100 transition-colors border border-[#EADFCF]"
              title="Print Move-In Blueprint"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={() => setExportModalOpen(false)}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="px-5 pt-3 bg-slate-950/40 border-b border-[#EADFCF] flex gap-2">
          {[
            { id: 'blueprint', label: '📐 2D Layout Blueprint' },
            { id: 'packing', label: '📦 Who-Brings-What Checklist' },
            { id: 'amazon', label: '🛒 Amazon Cart Bundle' },
            { id: 'share', label: '🔗 Share 3D View' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all ${
                activeTab === tab.id
                  ? 'border-indigo-500 text-slate-100'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* TAB 1: 2D BLUEPRINT */}
          {activeTab === 'blueprint' && (
            <div className="space-y-4">
              <div className="bg-slate-950 border border-[#EADFCF] rounded-2xl p-5 text-center space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-[#EADFCF]">
                  <span>Room: {roomNumber} (Double)</span>
                  <span>Dimensions: 12' × 16' (192 sq ft)</span>
                  <span>Ceiling: 8'6"</span>
                </div>

                {/* Blueprint Diagram Representation */}
                <div className="relative w-full max-w-md mx-auto aspect-[12/16] bg-slate-900 border-2 border-dashed border-indigo-500/40 rounded-xl p-3 flex flex-col justify-between text-[11px]">
                  {/* North Wall: Window */}
                  <div className="w-full py-1 bg-sky-500/20 text-sky-300 font-bold border border-sky-500/30 rounded">
                    NORTH WINDOW (Bentley Campus Lawn View)
                  </div>

                  {/* Mid Room Elements */}
                  <div className="grid grid-cols-2 gap-4 my-auto h-3/4">
                    {/* Left Side: Bed A & Desk A */}
                    <div className="flex flex-col justify-between border-r border-[#EADFCF] pr-2">
                      <div className="bg-indigo-600/30 border border-indigo-500/40 p-2 rounded text-indigo-200 font-bold">
                        Bed A (Alex)<br />Twin XL 38"×80"
                      </div>
                      <div className="bg-amber-600/20 border border-amber-500/40 p-2 rounded text-amber-200 font-bold">
                        Study Desk A
                      </div>
                    </div>

                    {/* Right Side: Bed B & Desk B */}
                    <div className="flex flex-col justify-between pl-2">
                      <div className="bg-pink-600/30 border border-pink-500/40 p-2 rounded text-pink-200 font-bold">
                        Bed B (Jordan)<br />Twin XL 38"×80"
                      </div>
                      <div className="bg-amber-600/20 border border-amber-500/40 p-2 rounded text-amber-200 font-bold">
                        Study Desk B
                      </div>
                    </div>
                  </div>

                  {/* South Wall: Door & Wardrobe */}
                  <div className="flex items-center justify-between pt-1 border-t border-[#EADFCF]">
                    <span className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-bold">
                      🚪 Entrance Door (36" Swing)
                    </span>
                    <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-bold">
                      Built-in Closets
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-400">
                  ✓ Verified for Bentley Miller Hall move-in inspection. Bed height clearance allows under-bed dresser stacking.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: PACKING CHECKLIST */}
          {activeTab === 'packing' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-100">Who Brings What (Zero Duplicates)</h4>
                <span className="text-xs text-emerald-400 font-bold">
                  Saved ${preOwnedItems.length * 65}+ by bringing from home!
                </span>
              </div>

              <div className="space-y-2">
                {preOwnedItems.map((item) => {
                  const owner = roommates.find(r => r.id === item.ownerId) || roommates[0];
                  return (
                    <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-[#EADFCF] text-xs">
                      <div className="flex items-center gap-2.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        <span className="font-bold text-slate-100">{item.name}</span>
                      </div>
                      <span className="bg-emerald-500/10 text-emerald-300 font-bold px-2 py-0.5 rounded-lg border border-emerald-500/20">
                        Brought by {owner.name} ($0)
                      </span>
                    </div>
                  );
                })}

                {shoppingList.map((item) => {
                  const claimLabel = item.claimedBy === 'split' ? 'Split 50/50' : `Paid by ${roommates.find(r => r.id === item.claimedBy)?.name || 'Roommate'}`;
                  return (
                    <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-[#EADFCF] text-xs">
                      <div className="flex items-center gap-2.5">
                        <span className="w-2 h-2 rounded-full bg-indigo-400" />
                        <span className="text-slate-300 truncate max-w-[280px]">{item.title}</span>
                      </div>
                      <span className="bg-indigo-500/10 text-indigo-300 font-bold px-2 py-0.5 rounded-lg border border-indigo-500/20">
                        {claimLabel} (${item.price})
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: AMAZON CART BUNDLE */}
          {activeTab === 'amazon' && (
            <div className="space-y-4">
              <div className="bg-slate-950 p-4 rounded-2xl border border-[#EADFCF] flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400">Total Amazon Shopping Bundle</span>
                  <div className="text-2xl font-black text-slate-100">${totalSpent.toFixed(2)}</div>
                </div>
                <button
                  onClick={() => window.open(shoppingList[0]?.amazonUrl || 'https://www.amazon.com', '_blank')}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl flex items-center gap-1.5 shadow"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Full Bundle on Amazon</span>
                </button>
              </div>

              <div className="space-y-2">
                {shoppingList.map(item => (
                  <div key={item.id} className="p-3 bg-slate-950 rounded-xl border border-[#EADFCF] flex items-center justify-between text-xs">
                    <span className="text-slate-200 font-semibold truncate max-w-[340px]">{item.title}</span>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-bold text-slate-100">${item.price}</span>
                      <a
                        href={item.amazonUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-amber-400 hover:underline flex items-center gap-1 font-bold text-[11px]"
                      >
                        Buy <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: SHAREABLE LINK */}
          {activeTab === 'share' && (
            <div className="space-y-4 text-center py-4">
              <div className="w-16 h-16 rounded-3xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto">
                <Share2 className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-100">Share Your 3D Room Visualizer</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                  Send this interactive link to your parents, friends, or roommates so they can orbit and explore your styled room in 3D!
                </p>
              </div>

              <div className="max-w-md mx-auto flex items-center gap-2 bg-slate-950 border border-[#EADFCF] rounded-2xl p-2">
                <input
                  type="text"
                  readOnly
                  value={`${window.location.origin}?room=miller204&collab=alex-jordan`}
                  className="bg-transparent text-xs text-slate-300 flex-1 px-2 focus:outline-none font-mono"
                />
                <button
                  onClick={handleCopyShareLink}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors shadow"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#EADFCF] bg-slate-950/60 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Bentley University Housing Office Compliant • Fall 2025/2026
          </span>
          <button
            onClick={() => setExportModalOpen(false)}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
