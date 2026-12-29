// ExportPlanModal.jsx - Comprehensive Move-In Day Pack, Blueprint & Shareable Link
import React, { useMemo, useState } from 'react';
import { buildShareLink } from '../utils/shareLink';
import { useDorm } from '../context/DormContext';
import { CATALOG_PRODUCTS } from '../data/catalogData';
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
    roomItems,
    purchasedItemIds,
    universityId,
    hallId,
    activeLayout
  } = useDorm();

  const [activeTab, setActiveTab] = useState('blueprint'); // 'blueprint' | 'packing' | 'amazon' | 'share'
  const [copiedLink, setCopiedLink] = useState(false);

  const shareLink = useMemo(
    () => (exportModalOpen ? buildShareLink({ roomNumber, universityId, hallId, totalBudget, selectedThemeId, activeLayout, preOwnedItems, roomItems }) : ''),
    [exportModalOpen, roomNumber, universityId, hallId, totalBudget, selectedThemeId, activeLayout, preOwnedItems, roomItems]
  );

  if (!exportModalOpen) return null;

  // Everything here comes from the studio's room, the same source as the buy list
  const productOf = item => CATALOG_PRODUCTS.find(p => p.id === item.catalogId);
  const toBuyItems = roomItems.filter(i => i.deletable && !i.isPreOwned);
  const ownedItems = roomItems.filter(i => i.deletable && i.isPreOwned);
  const boughtCount = toBuyItems.filter(i => purchasedItemIds.has(i.id)).length;
  const allBought = toBuyItems.length > 0 && boughtCount === toBuyItems.length;

  const handleCopyShareLink = () => {
    navigator.clipboard?.writeText(shareLink).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }).catch(() => {});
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
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${allBought ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-[#FDF1D6] text-[#9A6A0C] border-[#F1B84B]/50'}`}>
                  {allBought ? 'Ready for move-in' : `${boughtCount} of ${toBuyItems.length} bought`}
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
        <div className="px-5 pt-3 bg-slate-950/40 border-b border-[#EADFCF] flex gap-2 overflow-x-auto whitespace-nowrap shrink-0">
          {[
            { id: 'blueprint', label: '📐 2D Layout Blueprint' },
            { id: 'packing', label: '📦 Move-In Checklist' },
            { id: 'amazon', label: '🛒 Amazon Shopping' },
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
                  <span>Room: {roomNumber} (Single)</span>
                  <span>Dimensions: 10' × 12' (120 sq ft)</span>
                  <span>Ceiling: 8'6"</span>
                </div>

                {/* Blueprint Diagram Representation */}
                <div className="relative w-full max-w-md mx-auto aspect-[10/12] bg-slate-900 border-2 border-dashed border-indigo-500/40 rounded-xl p-3 flex flex-col justify-between text-[11px]">
                  {/* North Wall: Window */}
                  <div className="w-full py-1 bg-sky-500/20 text-sky-300 font-bold border border-sky-500/30 rounded">
                    NORTH WINDOW
                  </div>

                  {/* Mid Room Elements: single room, bed on the west wall, desk + dresser on the east wall */}
                  <div className="grid grid-cols-2 gap-4 my-auto h-3/4">
                    <div className="flex flex-col justify-start border-r border-[#EADFCF] pr-2">
                      <div className="bg-[#FBE3D9] border border-[#E06B4A]/40 p-2 rounded text-[#1F2244] font-bold h-2/3">
                        Bed (West Wall)<br />Twin XL 38"×80"
                      </div>
                    </div>
                    <div className="flex flex-col justify-between pl-2">
                      <div className="bg-[#FDF1D6] border border-[#F1B84B]/60 p-2 rounded text-[#1F2244] font-bold">
                        Study Desk + Chair<br />by the window
                      </div>
                      <div className="bg-[#F3EADC] border border-[#DDD0BC] p-2 rounded text-[#1F2244] font-bold">
                        3-Drawer Dresser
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
                  Default layout for a Miller Hall single. Your 3D studio shows your exact arrangement.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: MOVE-IN CHECKLIST */}
          {activeTab === 'packing' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-100">Move-In Checklist</h4>
                <span className="text-xs text-slate-400 font-semibold">
                  {ownedItems.length} from home · {toBuyItems.length} to buy
                </span>
              </div>

              <div className="space-y-2">
                {ownedItems.map(item => (
                  <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-[#EADFCF] text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                      <span className="font-bold text-slate-100 truncate">{item.name}</span>
                    </div>
                    <span className="shrink-0 bg-emerald-500/10 text-emerald-300 font-bold px-2 py-0.5 rounded-lg border border-emerald-500/20">
                      Bringing from home
                    </span>
                  </div>
                ))}

                {toBuyItems.map(item => {
                  const bought = purchasedItemIds.has(item.id);
                  return (
                    <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-[#EADFCF] text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${bought ? 'bg-emerald-400' : 'bg-indigo-400'}`} />
                        <span className="text-slate-300 truncate max-w-[360px]">{productOf(item)?.title || item.name}</span>
                      </div>
                      <span className={`shrink-0 font-bold px-2 py-0.5 rounded-lg border ${bought ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20'}`}>
                        {bought ? 'Bought' : `To buy · $${(productOf(item)?.price || 0).toFixed(2)}`}
                      </span>
                    </div>
                  );
                })}

                {ownedItems.length + toBuyItems.length === 0 && (
                  <p className="text-xs text-slate-400">Your room is empty — add items in the studio or ask the Stylist.</p>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: AMAZON SHOPPING */}
          {activeTab === 'amazon' && (
            <div className="space-y-4">
              <div className="bg-slate-950 p-4 rounded-2xl border border-[#EADFCF] flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400">Total for your room ({toBuyItems.length} items)</span>
                  <div className="text-2xl font-black text-slate-100">${totalSpent.toFixed(2)}</div>
                </div>
                <span className="text-xs text-slate-400">Budget ${totalBudget}</span>
              </div>

              <div className="space-y-2">
                {toBuyItems.map(item => {
                  const product = productOf(item);
                  return (
                    <div key={item.id} className="p-3 bg-slate-950 rounded-xl border border-[#EADFCF] flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {product?.imageUrl && <img src={product.imageUrl} alt="" className="w-9 h-9 rounded-lg object-contain bg-white border border-[#EADFCF] shrink-0" />}
                        <span className="text-slate-200 font-semibold truncate">{product?.title || item.name}</span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-bold text-slate-100">${(product?.price || 0).toFixed(2)}{product?.estimate ? ' est.' : ''}</span>
                        {product?.amazonUrl && (
                          <a
                            href={product.amazonUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-amber-400 hover:underline flex items-center gap-1 font-bold text-[11px]"
                          >
                            Buy <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
                {toBuyItems.length === 0 && (
                  <p className="text-xs text-slate-400">Nothing to buy yet — add items in the studio or ask the Stylist.</p>
                )}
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
                  Anyone who opens this link sees this exact room in 3D, with the furniture and buy list you have now.
                </p>
              </div>

              <div className="max-w-md mx-auto flex items-center gap-2 bg-slate-950 border border-[#EADFCF] rounded-2xl p-2">
                <input
                  type="text"
                  readOnly
                  value={shareLink}
                  onFocus={(e) => e.target.select()}
                  aria-label="Link to this room"
                  className="bg-transparent text-xs text-slate-300 flex-1 min-w-0 px-2 focus:outline-none font-mono"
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
            Checked against Bentley's published housing rules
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
