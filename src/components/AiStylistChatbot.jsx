// AiStylistChatbot.jsx - Conversational room stylist: layout commands plus Amazon product suggestions
import React, { useState, useRef, useEffect } from 'react';
import { useDorm } from '../context/DormContext';
import { processUserChatCommand } from '../services/aiStylistService';
import { CATALOG_PRODUCTS } from '../data/catalogData';
import { planDesign, planFollowUp, availableFollowUps } from '../services/designAgent';
import { 
  Send, 
  RotateCcw, 
  CheckCircle2, 
  Sparkles, 
  Sliders, 
  Bot,
  Zap,
  ArrowRight,
  ExternalLink,
  Plus,
  Check
} from 'lucide-react';

// Chat replies use **bold** / *italic*; render those instead of showing raw asterisks
function renderInlineMarkdown(text) {
  return String(text)
    .split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/g)
    .map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
      if (part.length > 2 && part.startsWith('*') && part.endsWith('*')) return <em key={i}>{part.slice(1, -1)}</em>;
      return part;
    });
}

// Compact Amazon product card shown inside a bot message
function ProductSuggestionCard({ product, added, onAdd }) {
  return (
    <div className="flex gap-2.5 p-2 rounded-lg bg-white border border-[#EADFCF]">
      <img
        src={product.imageUrl}
        alt={product.title}
        className="w-12 h-12 rounded-md object-contain bg-white border border-[#EADFCF] shrink-0"
      />
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-semibold text-[#1F2244] leading-snug line-clamp-2">{product.title}</div>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-[11px] font-mono font-bold text-[#1F2244]">${product.price.toFixed(2)}{product.estimate && <span className="font-sans font-semibold text-[#8A8798]"> est.</span>}</span>
          <a
            href={product.amazonUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] font-semibold text-[#9A6A0C] hover:text-[#C9573A] flex items-center gap-0.5"
          >
            Amazon <ExternalLink className="w-2.5 h-2.5" />
          </a>
          <button
            onClick={onAdd}
            disabled={added}
            className={`ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 transition-colors ${
              added ? 'bg-[#E3F3EA] text-[#2F7A55] cursor-default' : 'bg-[#E06B4A] hover:bg-[#C9573A] text-white'
            }`}
          >
            {added ? <><Check className="w-3 h-3 stroke-[3]" /> Added</> : <><Plus className="w-3 h-3 stroke-[3]" /> Add to room</>}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AiStylistChatbot() {
  const dormState = useDorm();
  const { chatMessages, setChatMessages, undoLastAction, actionHistory, roomItems, addItemToRoom } = dormState;
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  // Latest context functions/state for the multi-step agent (avoids stale closures between steps)
  const dormRef = useRef(dormState);
  dormRef.current = dormState;
  const [agentRunning, setAgentRunning] = useState(false);
  // The last design the stylist built, so follow-ups ("add more", "swap the rug") know the theme
  const lastPlanRef = useRef(null);
  // Items the stylist itself placed: the only ones a theme switch may pack away
  const agentItemIdsRef = useRef(new Set());

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, isTyping]);

  const handleSendMessage = (textToSend = null) => {
    const text = textToSend || inputValue;
    if (!text.trim() || agentRunning) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputValue('');
    setIsTyping(true);

    // Follow-ups on the current design ("show it at night", "swap the rug", "make it cheaper") and
    // design requests ("make it cozy", "I like basketball") both run as a visible multi-step agent
    const planState = { ...dormRef.current, agentItemIds: agentItemIdsRef.current };
    const plan = planFollowUp(text, planState, lastPlanRef.current) || planDesign(text, planState);
    if (plan) {
      setTimeout(() => runDesignAgent(plan), 500);
      return;
    }

    setTimeout(() => {
      const result = processUserChatCommand(text, dormState);
      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: result.reply,
        actionExecuted: result.action,
        canUndo: result.canUndo,
        suggestions: result.suggestions || null,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 400);
  };

  // Design agent: restyle, rearrange and furnish the room one visible step at a time
  const runDesignAgent = async (pack) => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const priceOf = id => CATALOG_PRODUCTS.find(p => p.id === id)?.price || 0;
    const nowTime = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Stay within the remaining budget: drop optional items from the end until the pack fits
    let steps = pack.steps.filter(st => st.kind !== 'add' || !dormRef.current.roomItems.some(i => i.catalogId === st.productId));
    // Pieces a theme switch packs away free up budget for the new design
    const freed = steps
      .filter(st => st.kind === 'removeMany')
      .flatMap(st => st.itemIds)
      .reduce((sum, itemId) => sum + priceOf(dormRef.current.roomItems.find(i => i.id === itemId)?.catalogId), 0);
    const remaining = dormRef.current.remainingBudget + freed;
    const addCost = list => list.filter(st => st.kind === 'add').reduce((sum, st) => sum + priceOf(st.productId), 0);
    const skipped = [];
    while (addCost(steps) > remaining && steps.some(st => st.kind === 'add')) {
      const lastAdd = [...steps].reverse().find(st => st.kind === 'add');
      skipped.push(lastAdd);
      steps = steps.filter(st => st !== lastAdd);
    }

    if (!steps.length) {
      setIsTyping(false);
      const text = skipped.length
        ? `That would go over your budget — you have $${Math.max(0, remaining).toFixed(2)} left. Try **"make it cheaper"** first, or raise your budget.`
        : pack.emptyText || `Your room already has everything for a ${pack.name} look ✨ Want me to try a different vibe? Try "make it cozy" or "I like Harry Potter".`;
      setChatMessages(prev => [...prev, { id: Date.now() + 1, sender: 'ai', text, followUps: pack.followUps, time: nowTime() }]);
      return;
    }

    const msgId = Date.now() + 1;
    setAgentRunning(true);
    setIsTyping(false);
    setChatMessages(prev => [
      ...prev,
      { id: msgId, sender: 'ai', text: pack.intro, agentSteps: [], agentTotal: steps.length, time: nowTime() }
    ]);

    const added = [];
    for (const step of steps) {
      await wait(750);
      const st = dormRef.current;
      if (step.kind === 'theme') st.applyStyleColors(step.themeId || pack.themeId);
      if (step.kind === 'layout') st.applyLayoutPreset(step.layout || pack.layout);
      if (step.kind === 'add') {
        const product = CATALOG_PRODUCTS.find(p => p.id === step.productId);
        if (product) {
          const newId = st.addItemToRoom(product);
          if (newId) agentItemIdsRef.current.add(newId);
          added.push(product.id);
        }
      }
      if (step.kind === 'remove') st.removeItem(step.itemId);
      if (step.kind === 'removeMany') st.removeItems(step.itemIds, step.label);
      if (step.kind === 'night') st.setAtmosphereMode('cozy-evening');
      if (step.kind === 'day') st.setAtmosphereMode('daylight');
      setChatMessages(prev => prev.map(m => (m.id === msgId ? { ...m, agentSteps: [...m.agentSteps, step.label] } : m)));
    }

    await wait(600);
    dormRef.current.setSelectedItemId(null); // finish on a clean view of the whole room
    const total = added.reduce((sum, id) => sum + priceOf(id), 0);
    // Totals that include estimated prices (illustrated fan items) are marked as estimates
    const hasEstimate = added.some(id => CATALOG_PRODUCTS.find(p => p.id === id)?.estimate);
    const totalText = `${hasEstimate ? '≈' : ''}$${total.toFixed(2)}${hasEstimate ? ' est.' : ''}`;
    const skippedNote = skipped.length
      ? `\n\nI left out ${skipped.length} item${skipped.length > 1 ? 's' : ''} to stay under your budget — ask me to add ${skipped.length > 1 ? 'them' : 'it'} anyway.`
      : '';
    const isFollowUp = pack.kind === 'followup';
    if (!isFollowUp) lastPlanRef.current = pack;
    const fanName = ['Star Wars', 'Harry Potter', 'Taylor Swift'].includes(pack.name) ? pack.name : pack.name?.toLowerCase();
    const text = isFollowUp
      ? pack.summary
        ? pack.summary()
        : `✨ Done — added ${added.length} item${added.length === 1 ? '' : 's'} (**${totalText}**). It's all in your buy list.${skippedNote}${
            pack.fanLevel === 2
              ? `\n\n🌟 **Fan level 2 of 3.** Say **"even more ${pack.fanName}"** to go all in.`
              : pack.fanLevel === 3
                ? `\n\n🌟 **Fan level: MAX.** This is the most ${pack.fanName} room I can build.`
                : ''
          }`
      : `✨ **Your ${pack.name ? `${fanName} ` : ''}room is ready** — ${added.length} items, **${totalText}** total. ${pack.outro}${skippedNote}${
          pack.superfan ? `\n\n🌟 **Fan level 1 of 3.** Say **"add more ${pack.name}"** to turn it up.` : ''
        }`;
    setChatMessages(prev => [
      ...prev,
      { id: Date.now() + 2, sender: 'ai', text, suggestions: added, followUps: pack.followUps, time: nowTime() }
    ]);
    setAgentRunning(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FFFFFF] border-l border-neutral-800 text-neutral-100 select-none">
      {/* Header */}
      <div className="p-4 border-b border-neutral-800 bg-[#FFFFFF] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-neutral-800 border border-neutral-700 flex items-center justify-center text-slate-100">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-xs font-bold text-slate-100">AlmaStyle Stylist</h3>
              <span className="text-[10px] font-mono bg-blue-500/10 text-blue-400 border border-blue-500/20 px-1.5 py-0.2 rounded font-semibold">
                {dormState.roomNumber}
              </span>
            </div>
            <p className="text-[10px] text-neutral-400">Suggests items, arranges your room, checks rules</p>
          </div>
        </div>

        {actionHistory.length > 0 && (
          <button
            onClick={undoLastAction}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-slate-100 transition-colors border border-neutral-700 text-xs font-medium"
            title="Undo last change"
          >
            <RotateCcw className="w-3 h-3 text-neutral-400" />
            <span>Undo</span>
          </button>
        )}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3.5">
        {chatMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`${msg.suggestions?.length ? 'w-full' : 'max-w-[88%]'} min-w-0 rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-[#1F2244] text-white font-medium shadow-sm'
                  : 'bg-[#F7F1E7] text-neutral-200 border border-neutral-800/80 shadow-sm'
              }`}
            >
              <div className="whitespace-pre-line space-y-1">
                {renderInlineMarkdown(msg.text)}
              </div>

              {/* Design agent progress checklist */}
              {msg.agentSteps && (
                <div className="mt-2 space-y-1">
                  {msg.agentSteps.map((label, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-[11px] text-[#1F2244]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2F7A55] shrink-0 mt-px" />
                      <span>{label}</span>
                    </div>
                  ))}
                  {msg.agentSteps.length < msg.agentTotal && (
                    <div className="flex items-center gap-1.5 text-[11px] text-[#8A8798]">
                      <span className="w-3.5 h-3.5 rounded-full border-2 border-[#E06B4A] border-t-transparent animate-spin shrink-0" />
                      <span>Designing… step {msg.agentSteps.length + 1} of {msg.agentTotal}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Amazon product suggestions */}
              {msg.suggestions?.length > 0 && (
                <div className="mt-2.5 space-y-1.5">
                  {msg.suggestions.map(id => {
                    const product = CATALOG_PRODUCTS.find(p => p.id === id);
                    if (!product) return null;
                    return (
                      <ProductSuggestionCard
                        key={id}
                        product={product}
                        added={roomItems.some(i => i.catalogId === id)}
                        onAdd={() => addItemToRoom(product)}
                      />
                    );
                  })}
                </div>
              )}

              {/* Next steps the presenter can tap after a design (below the cards so they stay in view;
                  only the ones that would do something right now) */}
              {availableFollowUps(msg.followUps, dormState).length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {availableFollowUps(msg.followUps, dormState).map(f => (
                    <button
                      key={f}
                      onClick={() => handleSendMessage(f)}
                      disabled={agentRunning}
                      className="text-[10px] font-bold px-2 py-1 rounded-full border border-[#E06B4A]/40 text-[#C9573A] bg-white hover:bg-[#FBE3D9] disabled:opacity-50 transition-colors"
                    >
                      {f}
                    </button>
                  ))}
                </div>
              )}

              {/* Action Pill with Undo */}
              {msg.actionExecuted && (
                <div className="mt-2.5 pt-2 border-t border-neutral-800 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400 font-mono">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{msg.actionExecuted}</span>
                  </div>
                  {msg.canUndo && (
                    <button
                      onClick={undoLastAction}
                      className="text-[10px] bg-neutral-900 hover:bg-neutral-800 text-neutral-300 px-2 py-0.5 rounded border border-neutral-700 flex items-center gap-1 font-medium"
                    >
                      <RotateCcw className="w-2.5 h-2.5 text-neutral-400" />
                      Revert
                    </button>
                  )}
                </div>
              )}
            </div>
            <span className="text-[10px] text-neutral-500 mt-1 px-1 font-mono">{msg.time}</span>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 text-neutral-400 text-xs py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            <span className="font-mono text-[11px]">Updating 3D spatial layout...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box (Robinhood minimalist style) */}
      <div className="p-3 bg-[#FFFFFF] border-t border-neutral-800">
        <div className="flex items-center gap-2 bg-[#FBF6EE] border border-neutral-800 focus-within:border-neutral-600 rounded-lg px-3 py-2 transition-colors">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask for ideas, or say “add a rug”…"
            className="flex-1 bg-transparent text-xs text-slate-100 placeholder-neutral-500 focus:outline-none"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputValue.trim() || agentRunning}
            className="p-1.5 rounded-md bg-[#1F2244] hover:bg-[#2E3466] disabled:opacity-20 text-white transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
