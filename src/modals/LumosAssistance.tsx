'use client'
import React, { useEffect, useRef, useState } from 'react';

import { ChevronDown, Loader2, Send, Sparkles, } from 'lucide-react';

import { chatWithAIAction } from '@/app/actions/chat';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface LumosAssistantProps {
  isOpen: boolean;
  onClose?: () => void;
}

export default function LumosAssistant({ isOpen, onClose }: LumosAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hello! I'm Lumos. I can help you analyze your portfolio, suggest rebalancing trades, or explain your risk profile. How can I assist you today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      const response = await chatWithAIAction(userMsg);
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error. Please try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 sm:inset-auto sm:bottom-23 sm:right-9.5 z-[150000] flex flex-col items-center justify-end sm:justify-start">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm sm:hidden" onClick={onClose} />

      <div className="relative w-full sm:max-w-[383px] h-[85vh] sm:h-[550px] flex flex-col bg-[#0c0c0e] border-t sm:border border-white/10 rounded-[24px] overflow-hidden animate-in slide-in-from-bottom-6 duration-300 shadow-[0px_24px_64px_0px_#000000]">

        <header className="shrink-0 p-5 flex items-center justify-between border-b border-white/5 bg-white/2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.5)]">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-[14px] font-bold text-white leading-none tracking-tight">Lumos Assistant</h3>
              <p className="text-[11px] text-zinc-500 font-medium mt-1">AI Portfolio Guidance</p>
            </div>
          </div>
          {onClose && (
            <button onClick={onClose} className="p-2 text-zinc-500 hover:text-white transition-colors sm:hidden">
              <ChevronDown className="w-5 h-5" />
            </button>
          )}
        </header>

        <div className="flex-1 p-5 space-y-4 overflow-y-auto custom-scrollbar" ref={scrollRef}>
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-2`}>
              <div className={`
                max-w-[85%] px-4 py-3 rounded-2xl text-[13px] leading-relaxed
                ${msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-tr-none'
                  : 'bg-zinc-900 text-zinc-200 border border-zinc-800 rounded-tl-none'}
              `}>
                {msg.content}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex items-start">
              <div className="bg-zinc-900 border border-zinc-800 px-4 py-3 rounded-2xl rounded-tl-none">
                <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="shrink-0 p-5 bg-white/2 border-t border-white/8 flex items-center gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your portfolio..."
              disabled={isLoading}
              className="w-full bg-white/4 border border-white/8 rounded-full px-5 py-2.5 text-[13px] text-white placeholder:text-white/50 focus:outline-none focus:border-blue-500/50 transition-all"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="w-10 h-10 rounded-full bg-[#3b82f6] flex items-center justify-center text-white hover:bg-blue-500 transition-all active:scale-95 shadow-lg shadow-blue-900/40"
          >
            <Send className="w-4 h-4 -translate-y-0.7" />
          </button>
        </form>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #27272a; border-radius: 10px; }
      `}</style>
    </div>
  );
}
