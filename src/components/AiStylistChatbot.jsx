// AiStylistChatbot.jsx - Conversational AI Dorm Stylist (Robinhood / Polymarket Minimalist UI)
import React, { useState, useRef, useEffect } from 'react';
import { useDorm } from '../context/DormContext';
import { processUserChatCommand } from '../services/aiStylistService';
import { 
  Send, 
  RotateCcw, 
  CheckCircle2, 
  Sparkles, 
  Sliders, 
  Bot,
  Zap,
  ArrowRight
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

export default function AiStylistChatbot() {
  const dormState = useDorm();
  const { chatMessages, setChatMessages, undoLastAction, actionHistory } = dormState;
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const quickPrompts = [
    'Loft the beds to maximize floor space',
    'Move desks by the north window',
    'Add a mini fridge near the appliance nook',
    'Switch theme to Modern Tech & Lo-Fi',
    'What are Bentley microwave rules?',
    'What is our remaining budget status?'
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, isTyping]);

  const handleSendMessage = (textToSend = null) => {
    const text = textToSend || inputValue;
    if (!text.trim()) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      const result = processUserChatCommand(text, dormState);
      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: result.reply,
        actionExecuted: result.action,
        canUndo: result.canUndo,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 400);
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
              <h3 className="text-xs font-bold text-slate-100">Bentley Room Stylist</h3>
              <span className="text-[10px] font-mono bg-blue-500/10 text-blue-400 border border-blue-500/20 px-1.5 py-0.2 rounded font-semibold">
                Miller 204
              </span>
            </div>
            <p className="text-[10px] text-neutral-400">Controls 3D layout, checks rules & budgets</p>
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

      {/* Quick Prompts (Polymarket segmented pills) */}
      <div className="p-2.5 bg-[#FBF6EE] border-b border-neutral-800 flex flex-wrap gap-1.5">
        <button
          onClick={() => handleSendMessage('Loft the beds to maximize floor space')}
          className="shrink-0 px-2.5 py-1 rounded-md bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border border-neutral-700 text-[11px] font-medium transition-colors"
        >
          Loft Beds
        </button>
        <button
          onClick={() => handleSendMessage('Move desks by the north window')}
          className="shrink-0 px-2.5 py-1 rounded-md bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border border-neutral-700 text-[11px] font-medium transition-colors"
        >
          Desks to Window
        </button>
        <button
          onClick={() => handleSendMessage('Add a mini fridge near the appliance nook')}
          className="shrink-0 px-2.5 py-1 rounded-md bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border border-neutral-700 text-[11px] font-medium transition-colors"
        >
          Add Mini Fridge
        </button>
        <button
          onClick={() => handleSendMessage('What is our remaining budget status?')}
          className="shrink-0 px-2.5 py-1 rounded-md bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border border-neutral-700 text-[11px] font-medium transition-colors"
        >
          Check Budget
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3.5">
        {chatMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-[#1F2244] text-white font-medium shadow-sm'
                  : 'bg-[#F7F1E7] text-neutral-200 border border-neutral-800/80 shadow-sm'
              }`}
            >
              <div className="whitespace-pre-line space-y-1">
                {renderInlineMarkdown(msg.text)}
              </div>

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
            placeholder="Type a spatial command or styling question..."
            className="flex-1 bg-transparent text-xs text-slate-100 placeholder-neutral-500 focus:outline-none"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputValue.trim()}
            className="p-1.5 rounded-md bg-[#1F2244] hover:bg-[#2E3466] disabled:opacity-20 text-white transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
