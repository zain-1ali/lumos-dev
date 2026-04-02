"use client";

import { useEffect, useRef, useState } from "react";

import { Send, Sparkles, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AIChatProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AIChat({ isOpen, onClose }: AIChatProps) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! I'm Lumos AI. I've analyzed your portfolio data and I'm ready to help you with insights, risk analysis, or rebalancing suggestions. How can I assist you today?",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollAnchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAnchorRef.current && isOpen) {
      scrollAnchorRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, userMessage] }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessages((prev) => [...prev, { role: "assistant", content: data.content }]);
      } else {
        setMessages((prev) => [
          ...prev,
          { 
            role: "assistant", 
            content: data.error || "Sorry, I encountered an error. Please check your API key and try again." 
          },
        ]);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "I'm having trouble connecting. Please check your internet and try again." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-24 right-8 z-[100] flex flex-col items-end mr-1.5">
      {/* Chat Window */}
      <div className="flex h-[550px] max-h-[calc(100vh-120px)] w-[380px] flex-col overflow-hidden rounded-[24px] border border-white/18 bg-[#FFFFFF]/10 shadow-[0px_24px_64px_0px_#000000] backdrop-blur-[2px] animate-in slide-in-from-bottom-6 duration-300">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/5 bg-white/2 p-5">
          <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[linear-gradient(135deg,#1D546D_0%,#2A7A9B_100%)] flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.3)] animate-in zoom-in-50">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-[14px] font-bold text-white leading-none tracking-tight">Lumos AI Assistant</h3>
              <p className="text-[11px] text-zinc-500 font-medium mt-1">Real-time portfolio guidance</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-zinc-500 cursor-pointer transition-colors"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-5 scrollbar-hide">
          <div className="flex flex-col gap-4">
            {messages.map((message, i) => (
              <div
                key={i}
                className={cn(
                  "flex flex-col max-w-[85%]",
                  message.role === "user" ? "ml-auto items-end" : "mr-auto items-start"
                )}
              >
                {/* <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-600 mb-1 px-1">
                  {message.role === "assistant" ? "Assistant" : "You"}
                </span> */}
                <div
                  className={cn(
                    "rounded-lg px-4 py-3 text-[13px] leading-relaxed break-words w-full",
                    message.role === "user"
                      ? "bg-blue-600 text-white shadow-md"
                      : "bg-white/6 text-white border border-white/5 shadow-sm"
                  )}
                >
                  {message.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex flex-col items-start max-w-[85%] mr-auto">
                <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-600 mb-1 px-1">
                  Assistant
                </span>
                <div className="flex gap-1 py-3 px-4 bg-zinc-900 border border-white/5 rounded-2xl rounded-tl-none">
                  <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500" />
                  <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500 [animation-delay:0.2s]" />
                  <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500 [animation-delay:0.4s]" />
                </div>
              </div>
            )}
            <div ref={scrollAnchorRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="border-t border-white/8 p-5 bg-white/2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your portfolio..."
              className="flex-1 bg-white/4 border border-white/8 rounded-full px-5 py-2.5 text-[13px] text-white placeholder:text-white/40 focus:outline-none focus:border-blue-500/50 transition-all"
            />
            <Button 
              type="submit" 
              size="icon" 
              disabled={!input.trim() || isLoading}
              className="ml-2 shrink-0 w-10 h-10 bg-[#3B82F6] rounded-full flex items-center justify-center text-white hover:bg-blue-500 transition-all active:scale-90 shadow-[0_0_15px_rgba(59,130,246,0.4)]"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
