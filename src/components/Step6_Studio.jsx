// Step6_Studio.jsx - Interactive 3D Room Studio (Robinhood / Polymarket / Instagram Minimalist UI)
import React, { useState } from 'react';
import { useDorm } from '../context/DormContext';
import RoomCanvas3D from './RoomCanvas3D';
import AiStylistChatbot from './AiStylistChatbot';
import RoomToBuyChecklist from './RoomToBuyChecklist';
import BuyListFullscreen from './BuyListFullscreen';
import { CATALOG_PRODUCTS } from '../data/catalogData';
import { 
  Box, 
  Layers, 
  Plus, 
  ShoppingBag, 
  Bot,
  ChevronUp, 
  ChevronDown, 
  FileText,
  Sliders,
  Zap
} from 'lucide-react';

export default function Step6_Studio() {
  const {
    activeUniversity,
    activeHall,
    roomNumber,
    activeRoomType,
    roomItems,
    addItemToRoom,
    applyLayoutPreset,
    activeLayout,
    selectedThemeId,
    totalBudget,
    totalSpent,
    remainingBudget,
    setExportModalOpen,
    setSelectedItemId
  } = useDorm();

  const [bottomDrawerOpen, setBottomDrawerOpen] = useState(false);
  const [showChecklistPanel, setShowChecklistPanel] = useState(true);
  const [showAiBotPanel, setShowAiBotPanel] = useState(true);
  // Below 1024px there's no room for three columns: one tab at a time, and the stylist keeps the room in view above it
  const [phoneTab, setPhoneTab] = useState('stylist'); // 'room' | 'stylist' | 'list'

  const handleFocusItemIn3D = (item) => {
    setSelectedItemId(item.id);
  };

  const toBuyCount = roomItems.filter(i => i.deletable && !i.isPreOwned).length;

  return (
    <div className="relative w-full h-[calc(100dvh-3.5rem)] flex flex-col bg-[#FBF6EE] text-neutral-100 overflow-hidden select-none">
      {/* Top Studio Control Bar (Robinhood / Polymarket clean header) */}
      <div className="h-12 bg-[#FFFFFF] border-b border-neutral-800 px-4 flex items-center justify-between gap-3 shrink-0 z-20 whitespace-nowrap">
        {/* Left: Campus Badge & Layout Presets */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="hidden 2xl:inline text-slate-100 font-bold">{activeUniversity.name}</span>
            <span className="hidden 2xl:inline text-neutral-500">•</span>
            <span className="text-slate-100 font-bold">{roomNumber}</span>
            <span className="hidden xl:inline text-neutral-500">•</span>
            <span className="hidden xl:inline text-neutral-400 font-mono text-[11px]">10' × 12'</span>
          </div>

          <div className="flex items-center gap-1 bg-[#FBF6EE] p-0.5 rounded-lg border border-neutral-800 text-xs">
            <span className="hidden sm:inline text-neutral-500 font-medium px-2 uppercase text-[10px]">Layout:</span>
            <button
              onClick={() => applyLayoutPreset('default')}
              className={`${activeLayout === 'default' ? 'px-2 py-0.5 rounded bg-neutral-800 text-slate-100 font-semibold hover:bg-neutral-700 transition-colors border border-neutral-700 flex items-center gap-1' : 'px-2 py-0.5 rounded text-neutral-300 hover:text-slate-100 hover:bg-neutral-800 transition-colors flex items-center gap-1'}`}
            >
              Default
            </button>
            <button
              onClick={() => applyLayoutPreset('lofted')}
              className={`${activeLayout === 'lofted' ? 'px-2 py-0.5 rounded bg-neutral-800 text-slate-100 font-semibold hover:bg-neutral-700 transition-colors border border-neutral-700 flex items-center gap-1' : 'px-2 py-0.5 rounded text-neutral-300 hover:text-slate-100 hover:bg-neutral-800 transition-colors flex items-center gap-1'}`}
            >
              <Zap className="w-3 h-3 text-amber-400" />  Loft Bed
            </button>
            <button
              onClick={() => applyLayoutPreset('window-desks')}
              className={`${activeLayout === 'window-desks' ? 'px-2 py-0.5 rounded bg-neutral-800 text-slate-100 font-semibold hover:bg-neutral-700 transition-colors border border-neutral-700 flex items-center gap-1' : 'px-2 py-0.5 rounded text-neutral-300 hover:text-slate-100 hover:bg-neutral-800 transition-colors flex items-center gap-1'}`}
            >
              Window Desk
            </button>
          </div>
        </div>

        {/* Right: Panel Toggles & Export Plan */}
        <div className="flex items-center gap-2">
          {/* Toggle Checklist Panel */}
          <button
            onClick={() => setShowChecklistPanel(!showChecklistPanel)}
            className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
              showChecklistPanel
                ? 'bg-neutral-800 text-slate-100 border-neutral-700 shadow-sm'
                : 'bg-transparent text-neutral-400 border-neutral-800 hover:text-slate-100'
            }`}
            title="Toggle Sourcing Checklist"
          >
            <ShoppingBag className="w-3.5 h-3.5 stroke-[1.75]" />
            <span className="hidden md:inline">To-Buy List</span>
            <span className="bg-[#FBF6EE] font-mono text-[10px] px-1.5 py-0.2 rounded font-bold border border-neutral-800">
              {toBuyCount}
            </span>
          </button>

          {/* Toggle AI Stylist Bot Panel */}
          <button
            onClick={() => setShowAiBotPanel(!showAiBotPanel)}
            className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
              showAiBotPanel
                ? 'bg-neutral-800 text-slate-100 border-neutral-700 shadow-sm'
                : 'bg-transparent text-neutral-400 border-neutral-800 hover:text-slate-100'
            }`}
            title="Toggle AI Stylist"
          >
            <Bot className="w-3.5 h-3.5 stroke-[1.75]" />
            <span className="hidden md:inline">AI Stylist</span>
          </button>

          {/* Export Plan */}
          <button
            onClick={() => setExportModalOpen(true)}
            aria-label="Export plan"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-[#1F2244] hover:bg-[#2E3466] text-white text-xs font-bold rounded-lg transition-colors shadow-sm"
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export Plan</span>
          </button>
        </div>
      </div>

      {/* Main Studio Body: Left Checklist + Center 3D + Right AI Bot */}
      <div className="flex-1 min-h-0 relative flex flex-col lg:flex-row overflow-hidden">
        {/* Left Side: To-Buy Checklist (With Amazon photos & live 3D sync) */}
        <div className={`${phoneTab === 'list' ? 'absolute inset-0 z-20' : 'hidden'} ${showChecklistPanel ? 'lg:block' : 'lg:hidden'} lg:static lg:w-72 xl:w-80 2xl:w-96 h-full shrink-0 lg:z-10 shadow-lg`}>
          <RoomToBuyChecklist onFocusItem={(item) => { handleFocusItemIn3D(item); setPhoneTab('room'); }} />
        </div>

        {/* Center: 3D Render & 2D Floor Plan Canvas */}
        <div className="flex-1 relative min-h-0 lg:h-full flex flex-col min-w-0 bg-[#FBF6EE]">
          <div className="flex-1 w-full h-full">
            <RoomCanvas3D />
          </div>

          {/* Bottom Drawer: Quick Add Items into Room (Instagram Shop style) */}
          <div className={`absolute bottom-0 left-0 right-0 z-10 transition-all pointer-events-auto ${phoneTab === 'stylist' ? 'hidden lg:block' : ''}`}>
            {/* Drawer Toggle Tab */}
            <div className="flex justify-center">
              <button
                onClick={() => setBottomDrawerOpen(!bottomDrawerOpen)}
                className="flex items-center gap-1.5 px-4 py-1 rounded-t-lg bg-[#FFFFFF] border-t border-x border-neutral-800 text-xs font-semibold text-neutral-300 hover:text-slate-100 shadow-md"
              >
                <Plus className="w-3.5 h-3.5 text-neutral-400" />
                <span>1-Click Place into 3D</span>
                {bottomDrawerOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Drawer Contents */}
            {bottomDrawerOpen && (
              <div className="bg-[#FFFFFF] border-t border-neutral-800 p-3 shadow-xl">
                <div className="max-w-5xl mx-auto flex items-center gap-3 overflow-x-auto scrollbar-none py-1">
                  {CATALOG_PRODUCTS.map(prod => (
                    <button
                      key={prod.id}
                      onClick={() => addItemToRoom(prod)}
                      className="shrink-0 flex items-center gap-2.5 p-2 pr-3.5 rounded-lg bg-[#FFFFFF] hover:bg-neutral-800 border border-neutral-800 hover:border-neutral-700 transition-all text-left group"
                    >
                      <img
                        src={prod.imageUrl}
                        alt={prod.title}
                        className="w-10 h-10 rounded-md object-cover shrink-0 bg-neutral-900 border border-neutral-800"
                      />
                      <div>
                        <span className="text-xs font-semibold text-slate-100 block group-hover:text-blue-400 truncate max-w-[140px]">
                          {prod.title}
                        </span>
                        <div className="flex items-center gap-2 text-[10px] text-neutral-400 mt-0.5">
                          <span className="font-mono text-slate-100">${prod.price}</span>
                          <span className="text-emerald-400 font-semibold">+ Place in 3D</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: AI Stylist Chatbot */}
        <div className={`${phoneTab === 'stylist' ? 'block' : 'hidden'} ${showAiBotPanel ? 'lg:block' : 'lg:hidden'} w-full h-[56%] border-t border-neutral-800 lg:border-t-0 lg:w-72 xl:w-80 2xl:w-96 lg:h-full shrink-0 z-10 shadow-lg`}>
          <AiStylistChatbot />
        </div>
      </div>

      {/* Phone and tablet tabs */}
      <nav className="lg:hidden shrink-0 grid grid-cols-3 bg-white border-t border-neutral-800 pb-[env(safe-area-inset-bottom)]" aria-label="Studio">
        {[['room', Box, 'Room'], ['stylist', Bot, 'Stylist'], ['list', ShoppingBag, `Buy list (${toBuyCount})`]].map(([id, Icon, label]) => (
          <button
            key={id}
            onClick={() => setPhoneTab(id)}
            aria-current={phoneTab === id ? 'page' : undefined}
            className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${phoneTab === id ? 'text-[#C9573A]' : 'text-neutral-400'}`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </nav>
      <BuyListFullscreen />
    </div>
  );
}
