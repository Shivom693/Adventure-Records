import React, { useState, useEffect, useRef } from 'react';
import { Bot, X, Send, User, RotateCcw, RefreshCw, WifiOff } from 'lucide-react';
import { queryAiAssistant } from '../services/aiService';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { 
      role: 'assistant', 
      text: "Hi! I'm the Adventure Records Assistant. How can I help you with your music releases, pricing, or metadata today?" 
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [lastPrompt, setLastPrompt] = useState('');
  const [isOffline, setIsOffline] = useState(typeof navigator !== 'undefined' ? !navigator.onLine : false);

  const messagesEndRef = useRef(null);
  const chatInputRef = useRef(null);

  // Monitor network online/offline state
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Auto-scroll to latest message
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, errorState]);

  // Focus input field when chat opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => chatInputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  // Global Keyboard shortcuts (Escape to close)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Clear Chat History
  const handleClearChat = () => {
    setMessages([
      { 
        role: 'assistant', 
        text: "Hi! I'm the Adventure Records Assistant. How can I help you with your music releases, pricing, or metadata today?" 
      }
    ]);
    setErrorState(null);
    setLastPrompt('');
  };

  // Send Message Handler
  const handleSendMessage = async (textToSend) => {
    const text = textToSend || input;
    if (!text || !text.trim() || isTyping) return;

    const trimmedText = text.trim();
    if (!textToSend) setInput('');
    setErrorState(null);
    setLastPrompt(trimmedText);

    // 1. Append User Message
    const userMsg = { role: 'user', text: trimmedText };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setIsTyping(true);

    // 2. Query AI Service
    const result = await queryAiAssistant({
      message: trimmedText,
      history: updatedMessages
    });

    setIsTyping(false);

    if (result.success && result.reply) {
      setMessages(prev => [
        ...prev, 
        { role: 'assistant', text: result.reply }
      ]);
    } else {
      const errorMsg = result.message || "Sorry, I couldn't process that request right now. Please try again.";
      setErrorState(errorMsg);

      setMessages(prev => [
        ...prev, 
        { 
          role: 'assistant', 
          text: errorMsg,
          isError: true,
          canRetry: result.canRetry !== false
        }
      ]);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isTyping && input.trim()) {
        handleSendMessage();
      }
    }
  };

  const suggestions = [
    "How much does a Single cost?",
    "Single vs EP vs Album pricing?",
    "What audio & artwork format is required?",
    "What is the Merchant UPI ID?"
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 font-outfit select-none">
      
      {/* 1. Floating Action Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="chatbot-bubble-btn relative p-3.5 rounded-none bg-[#0a0a0a] dark:bg-white text-white dark:text-[#0a0a0a] font-bold shadow-sm transition-opacity flex items-center justify-center cursor-pointer border border-black/20 dark:border-white/20"
          title="Open Adventure Records Assistant"
          aria-label="Open Adventure Records Assistant"
        >
          <Bot className="w-5 h-5 stroke-2" />
          
          {/* Online Indicator Status Dot */}
          <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
            <span className="inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 border border-white dark:border-black" />
          </span>
        </button>
      )}

      {/* 2. Floating Chat Modal Window */}
      {isOpen && (
        <div 
          role="dialog" 
          aria-label="Adventure Records Assistant Chat Window"
          className="w-[calc(100vw-2rem)] sm:w-[400px] h-[540px] max-h-[85vh] rounded-none border border-black/20 dark:border-white/20 bg-white dark:bg-[#0a0a0a] shadow-sm flex flex-col overflow-hidden relative" 
        >

          {/* Header Bar */}
          <div className="p-4 bg-zinc-100 dark:bg-[#141414] border-b border-black/15 dark:border-white/15 flex items-center justify-between">
            <div>
              <h4 className="font-heading font-bold text-sm text-[#0a0a0a] dark:text-white">Adventure Help Desk</h4>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-semibold tracking-wider uppercase">Support Assistant</p>
            </div>
            
            <div className="flex items-center gap-1">
              <button
                onClick={handleClearChat}
                className="p-2 rounded-none text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                title="Clear Chat History"
                aria-label="Clear Chat History"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-none text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                title="Close Chat"
                aria-label="Close Chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Offline Banner */}
          {isOffline && (
            <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 text-amber-700 dark:text-amber-400 text-xs font-semibold flex items-center gap-2">
              <WifiOff className="w-3.5 h-3.5 shrink-0" />
              <span>Offline Mode: You are currently disconnected from the internet.</span>
            </div>
          )}

          {/* Messages Log Container */}
          <div className="flex-grow overflow-y-auto p-4 space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 max-w-[88%] ${
                  msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''
                }`}
              >
                {/* Avatar Icon */}
                <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center font-bold text-xs uppercase ${
                  msg.role === 'user' 
                    ? 'bg-[#0a0a0a] text-white dark:bg-white dark:text-[#0a0a0a] border border-black/15 dark:border-white/15' 
                    : 'bg-zinc-200 text-[#0a0a0a] dark:bg-zinc-800 dark:text-white border border-black/15 dark:border-white/15'
                }`}>
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Message Bubble */}
                <div className={`p-3.5 rounded-none text-xs leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-[#0a0a0a] text-white dark:bg-white dark:text-[#0a0a0a] font-medium'
                    : msg.isError 
                      ? 'bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-300 font-medium'
                      : 'bg-zinc-100 dark:bg-white/5 border border-black/15 dark:border-white/15 text-[#0a0a0a] dark:text-zinc-200 font-medium'
                }`}>
                  {msg.text}

                  {/* Retry Button on Failure */}
                  {msg.isError && msg.canRetry !== false && lastPrompt && (
                    <div className="pt-2.5">
                      <button
                        onClick={() => handleSendMessage(lastPrompt)}
                        className="flex items-center gap-1.5 px-3 py-1 rounded-none bg-red-500/15 hover:bg-red-500/25 text-red-700 dark:text-red-300 font-bold text-[10px] uppercase tracking-wider transition-colors border border-red-500/30 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" /> Retry
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Typing Status Indicator */}
            {isTyping && (
              <div className="flex gap-3 max-w-[85%]">
                <div className="w-8 h-8 rounded-full bg-zinc-200 text-[#0a0a0a] dark:bg-zinc-800 dark:text-white border border-black/15 dark:border-white/15 flex items-center justify-center">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="p-3.5 rounded-none bg-zinc-100 dark:bg-white/5 border border-black/15 dark:border-white/15 flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                  <span className="font-semibold">Replying...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestions */}
          {messages.length <= 2 && (
            <div className="px-4 pb-2 pt-2 flex flex-wrap gap-2 border-t border-black/10 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.02]">
              {suggestions.map((sug, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(sug)}
                  className="px-3 py-1.5 rounded-none bg-white dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/15 border border-black/15 dark:border-white/15 text-[#0a0a0a] dark:text-zinc-300 hover:text-black dark:hover:text-white text-[11px] text-left transition-colors cursor-pointer font-medium"
                >
                  {sug}
                </button>
              ))}
            </div>
          )}

          {/* Input & Send Footer Bar */}
          <div className="p-3.5 bg-zinc-100 dark:bg-[#141414] border-t border-black/15 dark:border-white/15 flex gap-2 items-center">
            <input
              ref={chatInputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              disabled={isTyping}
              placeholder={isOffline ? "Offline mode active..." : "Ask a question..."}
              className="flex-grow bg-white dark:bg-[#0a0a0a] border border-black/20 dark:border-white/15 rounded-none px-4 py-2.5 text-xs text-[#0a0a0a] dark:text-white placeholder-zinc-500 dark:placeholder-zinc-500 focus:outline-none focus:border-black dark:focus:border-white transition-colors font-medium disabled:opacity-60"
            />

            <button
              onClick={() => handleSendMessage()}
              disabled={!input.trim() || isTyping}
              className="p-2.5 rounded-none bg-[#0a0a0a] dark:bg-white hover:opacity-90 text-white dark:text-[#0a0a0a] font-bold disabled:opacity-40 transition-opacity cursor-pointer flex items-center justify-center shrink-0"
              title="Send Message"
              aria-label="Send Message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

        </div>
      )}

    </div>
  );
};

export default Chatbot;
