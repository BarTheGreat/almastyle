// RoomToBuyChecklist.jsx - Studio buy list: what you still need to buy vs. what you already have
import React, { useState } from 'react';
import { useDorm } from '../context/DormContext';
import { CATALOG_PRODUCTS } from '../data/catalogData';
import { productThumb } from '../data/productThumbs';
import { getPlacementIssues } from '../utils/roomPhysics';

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
  DollarSign,
  Maximize2,
  Search,
  X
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
    addItemToRoom,
    purchasedItemIds,
    togglePurchased,
    setBuyListOpen
  } = useDorm();

  const [showCatalogSheet, setShowCatalogSheet] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showLinkForm, setShowLinkForm] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkName, setLinkName] = useState('');
  const [linkPrice, setLinkPrice] = useState('');

  // Every word of the query must appear in the title, brand or category
  const searchWords = searchQuery.toLowerCase().split(/\s+/).filter(Boolean);
  const searchResults = CATALOG_PRODUCTS.filter(p => {
    const hay = `${p.title} ${p.brand || ''} ${p.category || ''} ${p.threeD?.type || ''}`.toLowerCase();
    return searchWords.every(w => hay.includes(w.replace(/s$/, '')));
  });

  // Any Amazon product the user pastes becomes a catalog entry so the buy list can price it
  const handleAddFromLink = () => {
    const asin = linkUrl.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/i)?.[1];
    const product = {
      id: `custom-${Date.now()}`,
      title: linkName.trim(),
      brand: 'Amazon',
      category: 'Decor',
      price: parseFloat(linkPrice.replace(/[^0-9.]/g, '')) || 0,
      amazonUrl: linkUrl.trim() || `https://www.amazon.com/s?k=${encodeURIComponent(linkName.trim())}`,
      imageUrl: asin ? `https://images-na.ssl-images-amazon.com/images/P/${asin}.01.LZZZZZZZ.jpg` : productThumb('org-underbed-bins'),
      threeD: { type: 'decor', surface: true, color: '#F4A784', width: 0.8, depth: 0.8, height: 0.8 }
    };
    CATALOG_PRODUCTS.push(product);
    addItemToRoom(product);
    setLinkUrl(''); setLinkName(''); setLinkPrice(''); setShowLinkForm(false);
  };

  // Filter room items that are user-added / purchased / decor
  const dynamicItems = roomItems.filter(i => i.deletable);


  // Extract catalog & Amazon image details
  const getItemDetails = (item) => {
    const catalogMatch = CATALOG_PRODUCTS.find(p => p.id === item.catalogId);
    const shoppingMatch = shoppingList.find(p => p.id === item.catalogId || p.title === item.name);

    const price = item.isPreOwned ? 0 : (catalogMatch?.price || shoppingMatch?.price || 29.99);
    const amazonUrl = catalogMatch?.amazonUrl || shoppingMatch?.amazonUrl || `https://www.amazon.com/s?k=${encodeURIComponent(item.name)}`;
    const imageUrl = catalogMatch?.imageUrl || shoppingMatch?.imageUrl || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=300&q=80';
    const brand = catalogMatch?.brand || 'College Living';

    return { price, amazonUrl, imageUrl, brand, estimate: !!catalogMatch?.estimate };
  };

  // Items currently overlapping furniture, the door swing or the closet (same check as the 3D warnings)
  const placementIssueCount = roomItems.filter(i => i.type !== 'rug' && getPlacementIssues(i, roomItems).conflicts.length > 0).length;

  // "Have" = brought from home or already bought; everything else is still to buy
  const toBuyItems = dynamicItems.filter(i => !i.isPreOwned && !purchasedItemIds.has(i.id));
  const haveItems = dynamicItems.filter(i => i.isPreOwned || purchasedItemIds.has(i.id));
  const toBuyTotal = toBuyItems.reduce((sum, i) => sum + Number(getItemDetails(i).price), 0);
  const readyPct = dynamicItems.length ? Math.round((haveItems.length / dynamicItems.length) * 100) : 0;

  const renderItem = (item) => {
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
          ? 'bg-[#F3EADC] border-[#E06B4A] shadow-sm ring-1 ring-[#E06B4A]/30'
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
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-xs font-bold leading-snug text-slate-100 line-clamp-2">
              {item.name}
            </h4>
            <span className="font-mono text-xs font-bold text-slate-100 shrink-0">
              {item.isPreOwned ? '$0.00' : `$${details.price}${details.estimate ? ' est.' : ''}`}
            </span>
          </div>

          <div className="flex items-center gap-1.5 mt-1">
            {item.isPreOwned ? (
              <span className="text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.2 rounded">
                Brought from Home
              </span>
            ) : isPurchased ? (
              <span className="text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.2 rounded">
                Bought
              </span>
            ) : (
              <button
                onClick={(e) => { e.stopPropagation(); togglePurchased(item.id); }}
                className="text-[10px] font-bold bg-[#E06B4A] hover:bg-[#C9573A] text-white px-2 py-0.5 rounded-full flex items-center gap-1 transition-colors"
                title="Mark as bought"
              >
                <Check className="w-3 h-3 stroke-[3]" /> Got it
              </button>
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
            {!item.isPreOwned && <button
              onClick={() => togglePurchased(item.id)}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors flex items-center gap-1 ${
                isPurchased
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-neutral-800 text-neutral-300 border-neutral-700 hover:text-slate-100'
              }`}
            >
              <Check className="w-3 h-3 stroke-[2.5]" />
              <span>{isPurchased ? 'Bought' : 'Mark bought'}</span>
            </button>}
          </div>
        </div>
      )}
    </div>
  );
  };

  return (
    <div className="flex flex-col h-full bg-[#FFFFFF] border-r border-neutral-800 text-neutral-100 select-none">
      {/* Header: what's left to buy */}
      <div className="p-4 border-b border-neutral-800 bg-[#FFFFFF]">
        <div className="flex items-start justify-between pb-3">
          <div>
            <span className="text-[10px] font-semibold tracking-wider text-neutral-500 uppercase">
              Your Buy List
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="font-display text-2xl font-black tracking-tight text-[#E06B4A]">
                ${toBuyTotal.toFixed(2)}
              </span>
              <span className="text-xs text-neutral-500 whitespace-nowrap">left to buy</span>
            </div>
          </div>

          <button
            onClick={() => setShowCatalogSheet(!showCatalogSheet)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1F2244] hover:bg-[#2E3466] text-white text-xs font-semibold transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span className="whitespace-nowrap">Add</span>
          </button>
        </div>

        <button
          onClick={() => setBuyListOpen(true)}
          className="w-full mb-2 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#EADFCF] bg-white hover:bg-[#F6EEE2] text-xs font-bold text-[#1F2244] transition-colors"
        >
          <Maximize2 className="w-3.5 h-3.5" /> Open full shopping list
        </button>

        {/* Move-in readiness */}
        <div className="p-2.5 rounded-xl bg-[#FBF6EE] border border-neutral-800 text-xs">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-semibold text-neutral-200 whitespace-nowrap">{haveItems.length} of {dynamicItems.length} items ready</span>
            <span className={`font-mono font-semibold ${remainingBudget >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              ${remainingBudget.toFixed(0)} {remainingBudget >= 0 ? 'under budget' : 'over budget'}
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#EADFCF] overflow-hidden">
            <div className="h-full rounded-full bg-[#F1B84B] transition-all duration-500" style={{ width: `${readyPct}%` }} />
          </div>
        </div>
      </div>


      {/* Product search: real Amazon listings, or add any Amazon link */}
      <div className="px-3 pt-3 pb-2 border-b border-neutral-800 bg-[#FFFFFF] space-y-2">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8A8798]" />
          <input
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setShowCatalogSheet(true); }}
            onFocus={() => setShowCatalogSheet(true)}
            placeholder="Search products (lamp, rug, poster…)"
            className="w-full bg-[#FBF6EE] border border-[#EADFCF] rounded-xl pl-8 pr-8 py-2 text-xs text-slate-100 placeholder:text-[#8A8798] focus:outline-none focus:border-[#E06B4A]"
          />
          {showCatalogSheet && (
            <button
              onClick={() => { setShowCatalogSheet(false); setSearchQuery(''); setShowLinkForm(false); }}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8A8798] hover:text-[#1F2244]"
              title="Close search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {showCatalogSheet && (
          <div className="space-y-1.5">
            <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
              {searchResults.map(prod => {
                const inRoom = roomItems.some(i => i.catalogId === prod.id);
                return (
                  <div key={prod.id} className="flex items-center gap-2 p-1.5 rounded-xl bg-white border border-[#EADFCF]">
                    <img src={prod.imageUrl} alt={prod.title} className="w-11 h-11 rounded-lg object-contain bg-white border border-[#EADFCF] shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-semibold text-slate-100 leading-snug line-clamp-2">{prod.title}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[11px] font-mono font-bold text-slate-100">${Number(prod.price).toFixed(2)}{prod.estimate ? ' est.' : ''}</span>
                        {prod.rating && <span className="text-[10px] text-[#9A6A0C]">★ {prod.rating}</span>}
                        {prod.amazonUrl && (
                          <a href={prod.amazonUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] text-[#8A8798] hover:text-[#C9573A]" title="Open on Amazon">
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => addItemToRoom(prod)}
                      disabled={inRoom}
                      className={`shrink-0 text-[10px] font-bold px-2 py-1 rounded-full ${inRoom ? 'bg-[#E3F3EA] text-[#2F7A55]' : 'bg-[#E06B4A] hover:bg-[#C9573A] text-white'}`}
                    >
                      {inRoom ? 'Added' : '+ Add'}
                    </button>
                  </div>
                );
              })}
              {searchResults.length === 0 && (
                <div className="text-[11px] text-[#8A8798] px-1 py-2">No matches in our picks for "{searchQuery}".</div>
              )}
            </div>

            {/* Not finding it? Search Amazon directly or paste a link */}
            <div className="flex items-center gap-2 pt-1">
              <a
                href={`https://www.amazon.com/s?k=${encodeURIComponent(searchQuery || 'dorm room essentials')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center text-[11px] font-bold px-2 py-1.5 rounded-lg bg-[#F1B84B] hover:bg-[#E0A637] text-[#1F2244]"
              >
                Search Amazon{searchQuery ? ` for "${searchQuery}"` : ''} ↗
              </a>
              <button
                onClick={() => setShowLinkForm(v => !v)}
                className="text-[11px] font-bold px-2 py-1.5 rounded-lg border border-[#EADFCF] text-[#1F2244] hover:bg-[#F6EEE2] whitespace-nowrap"
              >
                + Paste link
              </button>
            </div>

            {showLinkForm && (
              <div className="p-2 rounded-xl border border-[#EADFCF] bg-[#FBF6EE] space-y-1.5">
                <input value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="Amazon product link" className="w-full bg-white border border-[#EADFCF] rounded-lg px-2 py-1.5 text-[11px] focus:outline-none focus:border-[#E06B4A]" />
                <div className="flex gap-1.5">
                  <input value={linkName} onChange={(e) => setLinkName(e.target.value)} placeholder="What is it?" className="flex-1 min-w-0 bg-white border border-[#EADFCF] rounded-lg px-2 py-1.5 text-[11px] focus:outline-none focus:border-[#E06B4A]" />
                  <input value={linkPrice} onChange={(e) => setLinkPrice(e.target.value)} placeholder="$ price" inputMode="decimal" className="w-20 bg-white border border-[#EADFCF] rounded-lg px-2 py-1.5 text-[11px] focus:outline-none focus:border-[#E06B4A]" />
                </div>
                <button
                  onClick={handleAddFromLink}
                  disabled={!linkName.trim()}
                  className="w-full text-[11px] font-bold px-2 py-1.5 rounded-lg bg-[#1F2244] hover:bg-[#2E3466] disabled:opacity-40 text-white"
                >
                  Add to room & buy list
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Item lists: still to buy, then already have */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {dynamicItems.length === 0 ? (
          <div className="text-center py-12 px-4 text-neutral-500">
            <Package className="w-8 h-8 mx-auto mb-2 opacity-30 stroke-[1.5]" />
            <p className="text-xs font-semibold text-neutral-400">Your room is empty</p>
            <p className="text-[11px] text-neutral-500 mt-1">Add items or tell the AI stylist to place furniture.</p>
          </div>
        ) : (
          <>
            <section>
              <div className="flex items-center justify-between px-1 mb-2">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-slate-100">
                  <ShoppingBag className="w-3.5 h-3.5 text-[#E06B4A]" />
                  Still to buy
                  <span className="text-[10px] font-semibold bg-[#FBE3D9] text-[#C9573A] px-1.5 rounded-full">{toBuyItems.length}</span>
                </h3>
                <span className="text-[11px] font-mono text-neutral-500">${toBuyTotal.toFixed(2)}</span>
              </div>
              {toBuyItems.length === 0 && purchasedItemIds.size === 0 ? (
                <div className="text-[11px] text-[#4A4C63] px-1 py-2 leading-relaxed">
                  Your room's a blank canvas. Tell the Stylist what you love, or search above to add pieces.
                </div>
              ) : toBuyItems.length === 0 ? (
                <div className="text-[11px] text-emerald-400 font-semibold px-1 py-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Nothing left to buy — you're move-in ready!
                </div>
              ) : (
                <div className="space-y-2">{toBuyItems.map(renderItem)}</div>
              )}
            </section>

            <section>
              <div className="flex items-center justify-between px-1 mb-2">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-slate-100">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  You have
                  <span className="text-[10px] font-semibold bg-emerald-900 text-emerald-400 px-1.5 rounded-full">{haveItems.length}</span>
                </h3>
              </div>
              <div className="space-y-2">{haveItems.map(renderItem)}</div>
            </section>
          </>
        )}
      </div>


      {/* Footer: Bentley Housing Rules Status */}
      <div className="p-3 bg-[#FBF6EE] border-t border-neutral-800 text-[11px] text-neutral-400 flex items-center justify-between">
        <span>Checked against Bentley housing rules</span>
        {placementIssueCount === 0 ? (
          <span className="font-semibold text-emerald-400">Everything fits</span>
        ) : (
          <span className="font-semibold text-rose-400">{placementIssueCount} placement {placementIssueCount === 1 ? 'issue' : 'issues'}</span>
        )}
      </div>
    </div>
  );
}
