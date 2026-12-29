import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, X, Send, User, RotateCcw, RefreshCw, WifiOff, Bot } from 'lucide-react';
import { queryAiAssistant } from '../services/aiService';
import { AI_CONFIG, CHATBOT_STRINGS } from '../config/aiConfig';
import { useCookieConsent } from '../context/CookieConsentContext';

const createWelcomeMessage = () => ({
  role: 'assistant',
  text: CHATBOT_STRINGS.WELCOME_MESSAGE,
  isWelcome: true,
  sources: []
});

/**
 * Renders assistant text with clickable Contact page links (plain text otherwise).
 */
const MessageText = ({ text }) => {
  const urlPattern = /(https:\/\/adventurerecords\.web\.app\/contact)/g;
  const parts = String(text || '').split(urlPattern);

  return (
    <>
      {parts.map((part, i) =>
        part === 'https://adventurerecords.web.app/contact' ? (
          <Link
            key={i}
            to="/contact"
            className="underline font-semibold break-all hover:opacity-75"
          >
            {CHATBOT_STRINGS.CONTACT_LINK_TEXT}
          </Link>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
};

const Chatbot = () => {
  const { showBanner, showSettings } = useCookieConsent();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([createWelcomeMessage()]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [lastPrompt, setLastPrompt] = useState('');
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  const messagesEndRef = useRef(null);
  const chatInputRef = useRef(null);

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

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => chatInputRef.current?.focus(), 120);
    }
  }, [isOpen]);

  // Escape closes the chat window
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Lock body scroll on mobile when full-screen chat is open (updates on viewport resize too)
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    const syncOverflow = () => {
      document.body.style.overflow = window.innerWidth < 640 ? 'hidden' : prevOverflow;
    };
    syncOverflow();
    window.addEventListener('resize', syncOverflow);
    return () => {
      window.removeEventListener('resize', syncOverflow);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const handleClearChat = () => {
    setMessages([createWelcomeMessage()]);
    setLastPrompt('');
    setInput('');
  };

  // Clear conversation history immediately when user logs out
  useEffect(() => {
    const onAppLogout = () => {
      setMessages([createWelcomeMessage()]);
      setLastPrompt('');
      setInput('');
      setIsOpen(false);
    };
    window.addEventListener('app-logout', onAppLogout);
    return () => window.removeEventListener('app-logout', onAppLogout);
  }, []);

  const handleSendMessage = async (textToSend) => {
    const rawText = typeof textToSend === 'string' ? textToSend : input;
    const trimmedText = rawText.trim();
    if (!trimmedText || isTyping) return;
    if (trimmedText.length > AI_CONFIG.MAX_MESSAGE_LENGTH) return;

    if (typeof textToSend !== 'string') {
      setInput('');
    }
    setLastPrompt(trimmedText);

    // Keep prior messages snapshot for API context (do not duplicate current user turn)
    const priorHistory = messages;
    const userMsg = { role: 'user', text: trimmedText };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    const result = await queryAiAssistant({
      message: trimmedText,
      history: priorHistory,
      onChunk: (partialText) => {
        if (!partialText) return;
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last && last.isStreaming) {
            return [...prev.slice(0, -1), { ...last, text: partialText }];
          }
          return [
            ...prev,
            {
              role: 'assistant',
              text: partialText,
              isStreaming: true,
              sources: []
            }
          ];
        });
      }
    });

    setIsTyping(false);

    if (result.success && result.reply) {
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.isStreaming) {
          return [
            ...prev.slice(0, -1),
            {
              role: 'assistant',
              text: result.reply,
              sources: result.sources || []
            }
          ];
        }
        return [
          ...prev,
          {
            role: 'assistant',
            text: result.reply,
            sources: result.sources || []
          }
        ];
      });
    } else {
      const errorMsg = result.message || CHATBOT_STRINGS.GENERIC_ERROR;
      setMessages((prev) => {
        const base = prev.length > 0 && prev[prev.length - 1].isStreaming
          ? prev.slice(0, -1)
          : prev;
        return [
          ...base,
          {
            role: 'assistant',
            text: errorMsg,
            isError: true,
            showContactLink: result.showContactLink !== false,
            canRetry: result.canRetry !== false
          }
        ];
      });
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isTyping && input.trim()) {
        handleSendMessage();
      }
    }
  };

  // Avoid overlapping the cookie banner on mobile/compact screens
  const launcherVisibilityClass = showSettings
    ? 'hidden'
    : showBanner
      ? 'bottom-[252px] right-4 sm:bottom-6 sm:right-6'
      : 'bottom-4 right-4 sm:bottom-6 sm:right-6';

  return (
    <div className="font-outfit">
      {/* 1. Floating Square Chat Launcher Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className={`chatbot-bubble-btn fixed z-[9991] flex items-center justify-center cursor-pointer ${launcherVisibilityClass}`}
          title={CHATBOT_STRINGS.LAUNCHER_TITLE}
          aria-label={CHATBOT_STRINGS.LAUNCHER_ARIA}
        >
          <MessageSquare className="w-4 h-4 stroke-[1.75]" />
        </button>
      )}

      {/* 2. Square Monochrome Chat Window (full-screen on mobile, corner panel on desktop) */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={CHATBOT_STRINGS.DIALOG_ARIA}
          className="fixed inset-0 h-[100dvh] w-full sm:inset-auto sm:bottom-6 sm:right-6 sm:w-[400px] sm:h-[580px] sm:max-h-[85vh] z-[9995] rounded-none border-0 sm:border border-black/25 dark:border-white/25 bg-white dark:bg-[#0a0a0a] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-zinc-100 dark:bg-[#141414] border-b border-black/15 dark:border-white/15 flex items-center justify-between gap-3 shrink-0">
            <div>
              <h4 className="font-heading font-bold text-sm text-[#0a0a0a] dark:text-white leading-tight">
                {CHATBOT_STRINGS.TITLE}
              </h4>
              <p className="editorial-eyebrow !text-[10px] mt-0.5">
                {CHATBOT_STRINGS.SUBTITLE}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClearChat}
                className="editorial-icon-btn"
                title={CHATBOT_STRINGS.CLEAR_TITLE}
                aria-label={CHATBOT_STRINGS.CLEAR_ARIA}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="editorial-icon-btn"
                title={CHATBOT_STRINGS.CLOSE_TITLE}
                aria-label={CHATBOT_STRINGS.CLOSE_ARIA}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Offline Banner */}
          {isOffline && (
            <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 text-amber-800 dark:text-amber-300 text-xs font-medium flex items-center gap-2 shrink-0">
              <WifiOff className="w-3.5 h-3.5 shrink-0" />
              <span>{CHATBOT_STRINGS.OFFLINE_BANNER}</span>
            </div>
          )}

          {/* Messages List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-2.5 max-w-[90%] ${
                  msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''
                }`}
              >
                {/* Square Avatar */}
                <div
                  className={`w-7 h-7 rounded-none shrink-0 flex items-center justify-center border border-black/20 dark:border-white/20 ${
                    msg.role === 'user'
                      ? 'bg-transparent text-[#0a0a0a] dark:text-white'
                      : 'bg-zinc-200 text-[#0a0a0a] dark:bg-zinc-800 dark:text-white'
                  }`}
                  aria-hidden="true"
                >
                  {msg.role === 'user' ? (
                    <User className="w-3.5 h-3.5" />
                  ) : (
                    <Bot className="w-3.5 h-3.5" />
                  )}
                </div>

                {/* Message Bubble: User outlined, Bot light grey fill */}
                <div
                  className={`p-3 rounded-none text-xs leading-relaxed whitespace-pre-wrap break-words ${
                    msg.role === 'user'
                      ? 'bg-transparent border border-black/35 dark:border-white/35 text-[#0a0a0a] dark:text-white font-medium'
                      : msg.isError
                        ? 'bg-red-500/10 border border-red-500/35 text-red-700 dark:text-red-300 font-medium'
                        : 'bg-zinc-100 dark:bg-zinc-900 border border-black/15 dark:border-white/15 text-[#0a0a0a] dark:text-zinc-200 font-normal'
                  }`}
                >
                  <MessageText text={msg.text} />

                  {/* Optional Grounding Sources */}
                  {Array.isArray(msg.sources) && msg.sources.length > 0 && (
                    <div className="pt-2.5 mt-2.5 border-t border-black/10 dark:border-white/10 space-y-1">
                      <p className="text-[10px] uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
                        {CHATBOT_STRINGS.SOURCES_LABEL}
                      </p>
                      <ul className="space-y-1">
                        {msg.sources.map((src, sIdx) => (
                          <li key={sIdx}>
                            <a
                              href={src.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] underline text-zinc-700 dark:text-zinc-300 hover:opacity-75 break-all"
                            >
                              {src.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Error Actions: Contact link & Retry */}
                  {msg.isError && (msg.showContactLink || (msg.canRetry !== false && lastPrompt)) && (
                    <div className="pt-2.5 flex flex-wrap items-center gap-2">
                      {msg.showContactLink && (
                        <Link
                          to="/contact"
                          onClick={() => setIsOpen(false)}
                          className="editorial-tag"
                        >
                          {CHATBOT_STRINGS.CONTACT_BUTTON_TEXT}
                        </Link>
                      )}
                      {msg.canRetry !== false && lastPrompt && (
                        <button
                          type="button"
                          onClick={() => handleSendMessage(lastPrompt)}
                          className="editorial-tag editorial-tag-danger"
                        >
                          <RefreshCw className="w-3 h-3" /> {CHATBOT_STRINGS.RETRY_BUTTON_TEXT}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Typing Indicator (hidden once streamed text starts arriving) */}
            {isTyping && !messages[messages.length - 1]?.isStreaming && (
              <div className="flex gap-2.5 max-w-[85%]" role="status" aria-live="polite">
                <div
                  className="w-7 h-7 rounded-none shrink-0 bg-zinc-200 text-[#0a0a0a] dark:bg-zinc-800 dark:text-white border border-black/20 dark:border-white/20 flex items-center justify-center"
                  aria-hidden="true"
                >
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="px-3.5 py-2.5 rounded-none bg-zinc-100 dark:bg-zinc-900 border border-black/15 dark:border-white/15 text-xs text-zinc-600 dark:text-zinc-300">
                  {CHATBOT_STRINGS.TYPING}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Questions (shown initially) */}
          {messages.length === 1 && (
            <div className="px-4 pb-3 pt-2.5 flex flex-wrap gap-2 border-t border-black/10 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.02] shrink-0">
              {CHATBOT_STRINGS.SUGGESTED_QUESTIONS.map((sug, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isTyping}
                  onClick={() => handleSendMessage(sug)}
                  className="editorial-tag !whitespace-normal !min-h-0 !py-1.5 text-left !leading-snug !tracking-[0.04em] !normal-case disabled:opacity-50"
                >
                  {sug}
                </button>
              ))}
            </div>
          )}

          {/* Privacy Warning + Multi-line Input */}
          <div className="p-3 bg-zinc-100 dark:bg-[#141414] border-t border-black/15 dark:border-white/15 space-y-2 shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="flex items-center justify-between gap-2 text-[10px] text-zinc-500 dark:text-zinc-400 leading-tight">
              <span>{CHATBOT_STRINGS.PRIVACY_WARNING}</span>
              {input.length >= 400 && (
                <span className="shrink-0 tabular-nums">
                  {input.length}/{AI_CONFIG.MAX_MESSAGE_LENGTH}
                </span>
              )}
            </div>

            <div className="flex gap-2 items-end">
              <textarea
                ref={chatInputRef}
                rows={1}
                value={input}
                maxLength={AI_CONFIG.MAX_MESSAGE_LENGTH}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isTyping}
                aria-label={CHATBOT_STRINGS.INPUT_ARIA}
                placeholder={isOffline ? CHATBOT_STRINGS.OFFLINE_PLACEHOLDER : CHATBOT_STRINGS.INPUT_PLACEHOLDER}
                className="flex-grow resize-none max-h-24 rounded-none px-3 py-2.5 text-xs font-medium bg-white dark:bg-[#0a0a0a] border border-black/25 dark:border-white/25 text-[#0a0a0a] dark:text-white focus:outline-none focus:border-black dark:focus:border-white disabled:opacity-60"
              />

              <button
                type="button"
                onClick={() => handleSendMessage()}
                disabled={!input.trim() || isTyping}
                className="editorial-icon-btn !w-[40px] !h-[40px] !min-w-[40px] !min-h-[40px] shrink-0"
                title={CHATBOT_STRINGS.SEND_TITLE}
                aria-label={CHATBOT_STRINGS.SEND_ARIA}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
