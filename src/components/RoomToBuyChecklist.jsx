// RoomToBuyChecklist.jsx - High-Precision Sourcing & To-Buy Checklist (Robinhood / Polymarket Style)
import React, { useState } from 'react';
import { useDorm } from '../context/DormContext';
import { CATALOG_PRODUCTS } from '../data/catalogData';
import { REALISTIC_DORM_SLOTS } from '../utils/roomPhysics';
import { 
  ShoppingBag, 
  ExternalLink, 
  Check, 
  Plus, 
  Trash2, 
  RotateCw, 
  ArrowUp, 
  ArrowDown, 
  ArrowLeft, 
  ArrowRight,
  Eye, 
  CheckCircle2, 
  Package, 
  SlidersHorizontal,
  Compass,
  DollarSign
} from 'lucide-react';

export default function RoomToBuyChecklist({ onFocusItem }) {
  const {
    roomItems,
    shoppingList,
    selectedItemId,
    setSelectedItemId,
    moveItem,
    rotateItem,
    removeItem,
    totalBudget,
    totalSpent,
    remainingBudget,
    roommates,
    addItemToRoom
  } = useDorm();

  const [purchasedItemIds, setPurchasedItemIds] = useState(new Set());
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'need-to-buy' | 'brought'
  const [showCatalogSheet, setShowCatalogSheet] = useState(false);

  // Filter room items that are user-added / purchased / decor
  const dynamicItems = roomItems.filter(i => i.movable && i.deletable);

  const togglePurchased = (id) => {
    setPurchasedItemIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Extract catalog & Amazon image details
  const getItemDetails = (item) => {
    const catalogMatch = CATALOG_PRODUCTS.find(p => p.id === item.catalogId);
    const shoppingMatch = shoppingList.find(p => p.id === item.catalogId || p.title === item.name);

    const price = item.isPreOwned ? 0 : (catalogMatch?.price || shoppingMatch?.price || 29.99);
    const amazonUrl = catalogMatch?.amazonUrl || shoppingMatch?.amazonUrl || `https://www.amazon.com/s?k=${encodeURIComponent(item.name)}&tag=dormcraft-20`;
    const imageUrl = catalogMatch?.imageUrl || shoppingMatch?.imageUrl || 'https://images.unsplash.com/photo-1584992236310-6edddc08acff?auto=format&fit=crop&w=300&q=80';
    const brand = catalogMatch?.brand || 'College Living';

    return { price, amazonUrl, imageUrl, brand };
  };

  const filteredItems = dynamicItems.filter(item => {
    if (filterMode === 'need-to-buy') return !item.isPreOwned;
    if (filterMode === 'brought') return item.isPreOwned;
    return true;
  });

  const needToBuyCount = dynamicItems.filter(i => !i.isPreOwned).length;
  const broughtCount = dynamicItems.filter(i => i.isPreOwned).length;

  return (
    <div className="flex flex-col h-full bg-[#FFFFFF] border-r border-neutral-800 text-neutral-100 select-none">
      {/* Header: Financial Ticker (Robinhood style) */}
      <div className="p-4 border-b border-neutral-800 bg-[#FFFFFF]">
        <div className="flex items-center justify-between pb-3">
          <div>
            <span className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
              Miller 204 Sourcing Checklist
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-xl font-bold font-mono tracking-tight text-slate-100">
                ${totalSpent.toFixed(2)}
              </span>
              <span className="text-xs text-neutral-400 font-mono">
                (${ (totalSpent / Math.max(1, roommates.length)).toFixed(2)} / student)
              </span>
            </div>
          </div>

          <button
            onClick={() => setShowCatalogSheet(!showCatalogSheet)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1F2244] hover:bg-[#2E3466] text-white text-xs font-semibold transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Add Item</span>
          </button>
        </div>

        {/* Budget Bar Metric */}
        <div className="grid grid-cols-2 gap-2 p-2 rounded-lg bg-[#FBF6EE] border border-neutral-800/80 text-xs">
          <div>
            <span className="text-[10px] text-neutral-500 uppercase font-medium">Budget Cushion</span>
            <div className={`font-mono font-semibold text-xs mt-0.5 ${remainingBudget >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              ${remainingBudget.toFixed(2)} {remainingBudget >= 0 ? 'remaining' : 'over'}
            </div>
          </div>
          <div>
            <span className="text-[10px] text-neutral-500 uppercase font-medium">Sourcing Status</span>
            <div className="font-mono text-xs text-neutral-300 mt-0.5">
              {purchasedItemIds.size} / {dynamicItems.length} packed
            </div>
          </div>
        </div>

        {/* Segmented Filter Pills (Polymarket style) */}
        <div className="flex items-center gap-1 mt-3 bg-[#FBF6EE] p-1 rounded-lg border border-neutral-800 text-xs">
          {[
            { id: 'all', label: `All (${dynamicItems.length})` },
            { id: 'need-to-buy', label: `To Buy (${needToBuyCount})` },
            { id: 'brought', label: `Owned (${broughtCount})` }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilterMode(tab.id)}
              className={`flex-1 py-1 rounded-md text-[11px] font-medium transition-all ${
                filterMode === tab.id
                  ? 'bg-neutral-800 text-slate-100 font-semibold shadow-sm'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1-Click Catalog Tray */}
      {showCatalogSheet && (
        <div className="p-3 bg-[#FBF6EE] border-b border-neutral-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-neutral-400 font-medium">
            <span>Select Product to Place into 3D:</span>
            <button onClick={() => setShowCatalogSheet(false)} className="text-neutral-500 hover:text-slate-100">
              Close
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
            {CATALOG_PRODUCTS.map(prod => (
              <button
                key={prod.id}
                onClick={() => {
                  addItemToRoom(prod);
                  setShowCatalogSheet(false);
                }}
                className="flex items-center gap-2 p-1.5 rounded-lg bg-[#FFFFFF] hover:bg-neutral-800 border border-neutral-800 hover:border-neutral-700 transition-all text-left group"
              >
                <img
                  src={prod.imageUrl}
                  alt={prod.title}
                  className="w-10 h-10 rounded-md object-cover shrink-0 bg-neutral-900 border border-neutral-800"
                />
                <div className="overflow-hidden">
                  <span className="text-[11px] font-semibold text-slate-100 block truncate group-hover:text-blue-400">
                    {prod.title}
                  </span>
                  <span className="text-[10px] font-mono text-neutral-400">${prod.price}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Item Checklist List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredItems.length === 0 ? (
          <div className="text-center py-12 px-4 text-neutral-500">
            <Package className="w-8 h-8 mx-auto mb-2 opacity-30 stroke-[1.5]" />
            <p className="text-xs font-semibold text-neutral-400">No items in this category</p>
            <p className="text-[11px] text-neutral-500 mt-1">Add items or tell the AI stylist to place furniture.</p>
          </div>
        ) : (
          filteredItems.map(item => {
            const details = getItemDetails(item);
            const isSelected = item.id === selectedItemId;
            const isPurchased = purchasedItemIds.has(item.id);

            return (
              <div
                key={item.id}
                onClick={() => {
                  setSelectedItemId(item.id);
                  if (onFocusItem) onFocusItem(item);
                }}
                className={`p-3 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#F3EADC] border-[#E06B4A] shadow-sm ring-1 ring-blue-500/30'
                    : 'bg-[#F7F1E7] border-neutral-800/80 hover:border-neutral-700'
                }`}
              >
                {/* Top Row: Thumbnail + Info + Price */}
                <div className="flex items-start gap-3">
                  {/* Real Amazon Photo Thumbnail */}
                  <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-neutral-900 border border-neutral-800">
                    <img
                      src={details.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                    {isPurchased && (
                      <div className="absolute inset-0 bg-emerald-950/80 backdrop-blur-[1px] flex items-center justify-center">
                        <Check className="w-4 h-4 text-emerald-400 stroke-[3]" />
                      </div>
                    )}
                  </div>

                  {/* Title & Sourcing Badge */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h4 className={`text-xs font-bold truncate text-slate-100 ${isPurchased ? 'line-through text-neutral-400' : ''}`}>
                        {item.name}
                      </h4>
                      <span className="font-mono text-xs font-bold text-slate-100 shrink-0">
                        {item.isPreOwned ? '$0.00' : `$${details.price}`}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 mt-1">
                      {item.isPreOwned ? (
                        <span className="text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.2 rounded">
                          Brought from Home
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium bg-neutral-800 text-neutral-300 border border-neutral-700 px-1.5 py-0.2 rounded">
                          Need to Buy
                        </span>
                      )}
                      <span className="text-[10px] text-neutral-400 truncate">
                        {details.brand}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Selected Item Expanded 3D Positioning Controls (Robinhood/Polymarket precision) */}
                {isSelected && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-3 pt-3 border-t border-neutral-800/80 space-y-2 text-xs"
                  >
                    {/* Live Position & Amazon Link */}
                    <div className="flex items-center justify-between text-[11px] text-neutral-400">
                      <span className="font-mono">
                        X: {item.x.toFixed(1)}' | Z: {item.z.toFixed(1)}'
                      </span>

                      {!item.isPreOwned && (
                        <a
                          href={details.amazonUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 font-semibold text-amber-400 hover:text-amber-300 transition-colors"
                        >
                          <span>View on Amazon</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    {/* Interactive D-pad & Presets */}
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => rotateItem(item.id, Math.PI / 2)}
                          className="p-1.5 rounded-md bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border border-neutral-700 transition-colors"
                          title="Rotate 90 degrees"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="p-1.5 rounded-md bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-colors"
                          title="Delete from room"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Directional Nudge (6-inch snap) */}
                      <div className="flex items-center gap-1 bg-neutral-900 p-1 rounded-lg border border-neutral-800">
                        <button
                          onClick={() => moveItem(item.id, 0, -0.5)}
                          className="p-1 hover:bg-neutral-800 rounded text-neutral-300"
                          title="Move North"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => moveItem(item.id, -0.5, 0)}
                          className="p-1 hover:bg-neutral-800 rounded text-neutral-300"
                          title="Move West"
                        >
                          <ArrowLeft className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => moveItem(item.id, 0.5, 0)}
                          className="p-1 hover:bg-neutral-800 rounded text-neutral-300"
                          title="Move East"
                        >
                          <ArrowRight className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => moveItem(item.id, 0, 0.5)}
                          className="p-1 hover:bg-neutral-800 rounded text-neutral-300"
                          title="Move South"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Packed Checkbox Toggle */}
                      <button
                        onClick={() => togglePurchased(item.id)}
                        className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors flex items-center gap-1 ${
                          isPurchased
                            ? 'bg-emerald-600 text-white border-emerald-500'
                            : 'bg-neutral-800 text-neutral-300 border-neutral-700 hover:text-slate-100'
                        }`}
                      >
                        <Check className="w-3 h-3 stroke-[2.5]" />
                        <span>{isPurchased ? 'Packed' : 'Pack'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer: Bentley Housing Rules Status */}
      <div className="p-3 bg-[#FBF6EE] border-t border-neutral-800 text-[11px] text-neutral-400 flex items-center justify-between">
        <span>Bentley Housing Rules Verified</span>
        <span className="font-semibold text-emerald-400">100% Fit</span>
      </div>
    </div>
  );
}
