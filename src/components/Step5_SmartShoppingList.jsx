// Step5_SmartShoppingList.jsx - Curated Amazon Product Recommendations & Shopping List
import React, { useState } from 'react';
import { useDorm } from '../context/DormContext';
import { CATALOG_PRODUCTS } from '../data/catalogData';
import { 
  ShoppingBag, 
  ExternalLink, 
  Check, 
  Plus, 
  Trash2, 
  Box, 
  Sparkles, 
  ArrowRight, 
  DollarSign, 
  Filter, 
  Star, 
  Users,
  ShieldCheck,
  Tag
} from 'lucide-react';

const CATEGORIES = ['All', 'Appliances', 'Bedding', 'Storage', 'Decor', 'Lighting'];

export default function Step5_SmartShoppingList() {
  const {
    shoppingList,
    setShoppingList,
    toggleShoppingItem,
    updateShoppingClaim,
    totalBudget,
    totalSpent,
    remainingBudget,
    roommates,
    addItemToRoom,
    setCurrentStep
  } = useDorm();

  const [activeCategory, setActiveCategory] = useState('All');
  const [showAddCustomModal, setShowAddCustomModal] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customPrice, setCustomPrice] = useState('');
  const [customCategory, setCustomCategory] = useState('Decor');
  const [customUrl, setCustomUrl] = useState('');

  const filteredCatalog = CATALOG_PRODUCTS.filter(item => {
    if (activeCategory === 'All') return true;
    return item.category === activeCategory;
  });

  const handleAddCustomProduct = (e) => {
    e.preventDefault();
    if (!customTitle.trim() || !customPrice) return;

    const newProd = {
      id: `custom-prod-${Date.now()}`,
      title: customTitle.trim(),
      brand: 'Custom Amazon Find',
      category: customCategory,
      price: parseFloat(customPrice),
      rating: 4.8,
      reviews: 120,
      dimensions: { wInches: 18, dInches: 18, hInches: 18 },
      amazonUrl: customUrl.trim() || `https://www.amazon.com/s?k=${encodeURIComponent(customTitle)}&tag=dormcraft-20`,
      imageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=400&q=80',
      badge: 'Custom Added',
      description: 'Custom product added by user.',
      claimedBy: 'split',
      inRoom: true
    };

    setShoppingList(prev => [...prev, newProd]);
    addItemToRoom(newProd);
    setCustomTitle('');
    setCustomPrice('');
    setCustomUrl('');
    setShowAddCustomModal(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 select-none">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold border border-indigo-500/20">
          <Sparkles className="w-3.5 h-3.5" />
          Step 5 • Recommended Products & Amazon Links
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
          Your Curated Miller Hall Shopping List
        </h1>
        <p className="text-sm text-slate-400 max-w-xl mx-auto">
          Tailored to your aesthetic and Bentley University's exact room constraints. Change, add, or claim items—all links direct straight to Amazon.
        </p>
      </div>

      {/* Floating Cost & Budget Summary Bar */}
      <div className="bg-slate-900/90 border border-[#EADFCF] rounded-3xl p-5 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Cart</span>
            <div className="text-2xl font-black text-slate-100">${totalSpent.toFixed(2)}</div>
          </div>
          <div className="h-8 w-px bg-slate-800" />
          {roommates.length > 1 && (<>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Cost / Roommate</span>
            <div className="text-2xl font-black text-indigo-400">
              ${(totalSpent / Math.max(1, roommates.length)).toFixed(2)}
            </div>
          </div>
          <div className="h-8 w-px bg-slate-800" />
          </>)}
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Budget Status</span>
            <div className={`text-2xl font-black ${remainingBudget >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              ${remainingBudget.toFixed(2)} {remainingBudget >= 0 ? 'cushion' : 'over'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAddCustomModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-[#EADFCF] transition-colors shadow"
          >
            <Plus className="w-4 h-4 text-indigo-400" />
            <span>Add Any Amazon Link</span>
          </button>

          <button
            onClick={() => setCurrentStep(6)}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition-all hover:scale-102"
          >
            <Box className="w-4 h-4" />
            <span>View in 3D Room</span>
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2 flex items-center gap-1">
          <Filter className="w-3.5 h-3.5" /> Category:
        </span>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeCategory === cat
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-slate-900/80 text-slate-400 hover:text-slate-100 border border-[#EADFCF]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Catalog Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredCatalog.map(product => {
          const inList = shoppingList.find(i => i.id === product.id);

          return (
            <div
              key={product.id}
              className={`bg-slate-900/80 border rounded-3xl p-4 transition-all flex flex-col justify-between ${
                inList
                  ? 'border-indigo-500/60 shadow-lg shadow-indigo-600/10'
                  : 'border-[#EADFCF] hover:border-[#DDD0BC]'
              }`}
            >
              <div>
                {/* Image and Badges */}
                <div className="relative h-44 rounded-2xl overflow-hidden bg-slate-950">
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5">
                    <span className="bg-slate-900/90 backdrop-blur-md text-indigo-300 text-[10px] font-bold px-2.5 py-1 rounded-full border border-indigo-500/20">
                      {product.badge}
                    </span>
                  </div>
                  <div className="absolute bottom-2.5 right-2.5 bg-slate-950/80 backdrop-blur-md text-slate-100 text-sm font-black px-2.5 py-1 rounded-xl">
                    ${product.price}
                  </div>
                </div>

                {/* Details */}
                <div className="mt-3.5 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-semibold text-indigo-400">{product.brand}</span>
                    <span className="flex items-center gap-1 text-amber-400">
                      <Star className="w-3 h-3 fill-amber-400" />
                      {product.rating} ({product.reviews.toLocaleString()})
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-100 line-clamp-2 leading-snug">
                    {product.title}
                  </h4>
                  <p className="text-xs text-slate-400 line-clamp-2">
                    {product.description}
                  </p>
                </div>
              </div>

              {/* Action and Amazon Link */}
              <div className="mt-4 pt-3 border-t border-[#EADFCF] space-y-2.5">
                {/* Who pays selector if added */}
                {inList && roommates.length > 1 && (
                  <div className="flex items-center justify-between text-xs bg-slate-950/60 px-2.5 py-1.5 rounded-xl border border-[#EADFCF]">
                    <span className="text-[11px] text-slate-400 font-medium">Claimed:</span>
                    <select
                      value={inList.claimedBy}
                      onChange={(e) => updateShoppingClaim(product.id, e.target.value)}
                      className="bg-transparent text-xs text-indigo-300 font-bold focus:outline-none"
                    >
                      <option value="split" className="bg-slate-900">Split 50/50</option>
                      {roommates.map(r => (
                        <option key={r.id} value={r.id} className="bg-slate-900">Paid by {r.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleShoppingItem(product)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      inList
                        ? 'bg-emerald-600 text-white shadow'
                        : 'bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white'
                    }`}
                  >
                    {inList ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>In Shopping List</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add to List</span>
                      </>
                    )}
                  </button>

                  <a
                    href={product.amazonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 transition-colors shadow"
                    title="View on Amazon"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-4">
        <button
          onClick={() => setCurrentStep(4)}
          className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-100 transition-colors"
        >
          Back to Inventory & Budget
        </button>

        <button
          onClick={() => setCurrentStep(6)}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-2xl shadow-lg shadow-indigo-600/30 transition-all hover:scale-102"
        >
          <span>Open 3D Studio & Room Stylist</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Add Custom Amazon Product Modal */}
      {showAddCustomModal && (
        <div className="fixed inset-0 bg-[#1F2244]/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleAddCustomProduct}
            className="bg-slate-900 border border-[#EADFCF] rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#EADFCF]">
              <h3 className="font-bold text-slate-100 text-base">Add Product from Amazon</h3>
              <button
                type="button"
                onClick={() => setShowAddCustomModal(false)}
                className="text-slate-400 hover:text-slate-100 text-xs"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Product Title</label>
              <input
                type="text"
                required
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g. Memory Foam Pillow or Desk Lamp"
                className="w-full bg-slate-950 border border-[#EADFCF] rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  placeholder="34.99"
                  className="w-full bg-slate-950 border border-[#EADFCF] rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Category</label>
                <select
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-[#EADFCF] rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Decor">Decor</option>
                  <option value="Bedding">Bedding</option>
                  <option value="Appliances">Appliances</option>
                  <option value="Storage">Storage</option>
                  <option value="Lighting">Lighting</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Amazon Product URL (optional)</label>
              <input
                type="url"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="https://www.amazon.com/dp/..."
                className="w-full bg-slate-950 border border-[#EADFCF] rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="pt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddCustomModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow"
              >
                Add to List & Room
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
