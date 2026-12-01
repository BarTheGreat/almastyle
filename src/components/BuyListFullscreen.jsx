// BuyListFullscreen.jsx - Big, easy-to-follow shopping list for actually buying the room
import React from 'react';
import { useDorm } from '../context/DormContext';
import { CATALOG_PRODUCTS } from '../data/catalogData';
import { X, ExternalLink, Check, Printer, ShoppingBag, CheckCircle2 } from 'lucide-react';

function ItemRow({ item, product, status, onToggle }) {
  const price = item.isPreOwned ? 0 : product?.price || 0;
  const done = status !== 'buy';
  return (
    <div className={`flex items-center gap-4 p-4 rounded-2xl border bg-white ${done ? 'border-[#EADFCF] opacity-75' : 'border-[#EADFCF] shadow-sm'}`}>
      <div className="w-24 h-24 rounded-xl overflow-hidden bg-white border border-[#EADFCF] shrink-0 flex items-center justify-center">
        {product?.imageUrl && <img src={product.imageUrl} alt={item.name} className="max-w-full max-h-full object-contain" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className={`text-base font-bold text-[#1F2244] leading-snug ${status === 'bought' ? 'line-through decoration-[#E06B4A]/60' : ''}`}>
          {product?.title || item.name}
        </div>
        <div className="text-sm text-[#8A8798] mt-0.5">{product?.brand || item.category}</div>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <span className="text-lg font-mono font-bold text-[#1F2244]">${price.toFixed(2)}{product?.estimate && !item.isPreOwned && <span className="text-xs font-sans font-semibold text-[#8A8798]"> est.</span>}</span>
          {status === 'owned' ? (
            <span className="text-xs font-semibold bg-[#E3F3EA] text-[#2F7A55] px-2 py-1 rounded-full">Bringing from home</span>
          ) : product?.amazonUrl ? (
            <a
              href={product.amazonUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-bold bg-[#F1B84B] hover:bg-[#E0A637] text-[#1F2244] px-3 py-1.5 rounded-lg transition-colors"
            >
              Buy on Amazon <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : null}
        </div>
      </div>
      {status !== 'owned' && (
        <button
          onClick={onToggle}
          className={`shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border transition-colors ${
            status === 'bought'
              ? 'bg-[#2F7A55] border-[#2F7A55] text-white'
              : 'bg-white border-[#DDD0BC] text-[#1F2244] hover:border-[#E06B4A] hover:text-[#C9573A]'
          }`}
        >
          <span className={`w-5 h-5 rounded-md border-2 flex items-center justify-center ${status === 'bought' ? 'border-white' : 'border-current'}`}>
            {status === 'bought' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
          </span>
          {status === 'bought' ? 'Got it' : 'Mark as bought'}
        </button>
      )}
    </div>
  );
}

export default function BuyListFullscreen() {
  const { buyListOpen, setBuyListOpen, roomItems, purchasedItemIds, togglePurchased, totalBudget, roomNumber } = useDorm();
  if (!buyListOpen) return null;

  const productOf = item => CATALOG_PRODUCTS.find(p => p.id === item.catalogId);
  const items = roomItems.filter(i => i.deletable);
  const toBuy = items.filter(i => !i.isPreOwned && !purchasedItemIds.has(i.id));
  const bought = items.filter(i => !i.isPreOwned && purchasedItemIds.has(i.id));
  const owned = items.filter(i => i.isPreOwned);
  const sum = list => list.reduce((acc, i) => acc + (productOf(i)?.price || 0), 0);
  const leftToBuy = sum(toBuy);
  const spent = sum(bought);
  const readyPct = items.length ? Math.round(((bought.length + owned.length) / items.length) * 100) : 0;

  const Section = ({ title, icon, list, status, note }) =>
    list.length > 0 && (
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#1F2244]" style={{ fontFamily: 'var(--font-display)' }}>
            {icon} {title} <span className="text-sm font-semibold text-[#8A8798]">({list.length})</span>
          </h2>
          {note && <span className="text-sm font-mono text-[#4A4C63]">{note}</span>}
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
          {list.map(item => (
            <ItemRow key={item.id} item={item} product={productOf(item)} status={status} onToggle={() => togglePurchased(item.id)} />
          ))}
        </div>
      </section>
    );

  return (
    <div className="fixed inset-0 z-50 bg-[#FBF6EE] overflow-y-auto print:static">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-[#EADFCF]">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center gap-4 justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#8A8798]">Shopping list · {roomNumber}</div>
            <div className="flex items-baseline gap-3 mt-0.5">
              <span className="text-3xl font-black text-[#E06B4A]" style={{ fontFamily: 'var(--font-display)' }}>${leftToBuy.toFixed(2)}</span>
              <span className="text-sm text-[#4A4C63]">left to buy · ${spent.toFixed(2)} bought · budget ${totalBudget}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#EADFCF] bg-white text-sm font-semibold text-[#1F2244] hover:bg-[#F6EEE2]"
            >
              <Printer className="w-4 h-4" /> Print
            </button>
            <button
              onClick={() => setBuyListOpen(false)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1F2244] hover:bg-[#2E3466] text-white text-sm font-semibold"
            >
              <X className="w-4 h-4" /> Back to studio
            </button>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-6 pb-3">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4A4C63] mb-1">
            <span>{bought.length + owned.length} of {items.length} items ready for move-in</span>
            <span>{readyPct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-[#EADFCF] overflow-hidden">
            <div className="h-full rounded-full bg-[#F1B84B] transition-all duration-500" style={{ width: `${readyPct}%` }} />
          </div>
        </div>
      </div>

      {/* Lists */}
      <div className="max-w-6xl mx-auto px-6 py-6 space-y-8">
        {items.length === 0 && (
          <div className="text-center py-20 text-[#8A8798]">Your room is empty — add items in the studio or ask the stylist.</div>
        )}
        {toBuy.length === 0 && items.length > 0 && (
          <div className="flex items-center gap-2 p-4 rounded-2xl bg-[#E3F3EA] text-[#2F7A55] font-bold">
            <CheckCircle2 className="w-5 h-5" /> Everything's bought — you're move-in ready!
          </div>
        )}
        <Section title="Still to buy" icon={<ShoppingBag className="w-5 h-5 text-[#E06B4A]" />} list={toBuy} status="buy" note={`$${leftToBuy.toFixed(2)}`} />
        <Section title="Bought" icon={<Check className="w-5 h-5 text-[#2F7A55]" />} list={bought} status="bought" note={`$${spent.toFixed(2)}`} />
        <Section title="Bringing from home" icon={<CheckCircle2 className="w-5 h-5 text-[#2F7A55]" />} list={owned} status="owned" />
      </div>
    </div>
  );
}
