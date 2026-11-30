'use client';

import React, { useState, useRef, useEffect, useLayoutEffect, useMemo, createContext, useContext } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Send,
  Paperclip,
  X,
  FileText,
  Image as ImageIcon,
  Copy,
  Sparkles,
  User,
  Bot,
  AlertCircle,
  Menu,
  MessageSquare,
  Plus,
  Trash2,
} from 'lucide-react';
import { cn, copyToClipboard } from '../../lib/utils';
import { OreSpinner } from '../../lib/mc';

// =============================================================================
// DESIGN SYSTEM CONSTANTS & SPRING TOKENS
// =============================================================================

const SPRING_PHYSICS = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 34,
  mass: 0.7,
};

// =============================================================================
// TYPES & INTERFACES
// =============================================================================

export type MessageRole = 'user' | 'assistant' | 'system';
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'failed' | 'streaming';

export interface ChatAttachment {
  id: string;
  name: string;
  size?: string;
  type?: 'image' | 'file' | 'code';
  url?: string;
}

export interface ChatMessageItem {
  id: string;
  role: MessageRole;
  content: string;
  author?: string;
  timestamp?: string;
  status?: MessageStatus;
  attachments?: ChatAttachment[];
}

export interface ChatConversationThread {
  id: string;
  title: string;
  timestamp: string;
  group?: 'Today' | 'Yesterday' | 'Previous' | string;
}

export interface ChatContextValue {
  messages: ChatMessageItem[];
  onSendMessage: (content: string, attachments?: ChatAttachment[]) => void;
  isGenerating?: boolean;
  activeThreadId?: string;
  onSelectThread?: (threadId: string) => void;
  onNewChat?: () => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  threads?: ChatConversationThread[];
  accentColor?: string;
}

const ChatContext = createContext<ChatContextValue | null>(null);

/** White Ore pixel check (the shared Check icon is a coloured game sprite). */
const CHECK_GLYPH = ['.......', '......X', '.....X.', 'X...X..', '.X.X...', '..X....', '.......'];
const CheckGlyph: React.FC<{ className?: string }> = ({ className }) => (
  <svg aria-hidden viewBox="0 0 7 7" width={14} height={14} fill="currentColor" shapeRendering="crispEdges" className={className}>
    {CHECK_GLYPH.flatMap((r, y) => Array.from(r).map((c, x) => (c === 'X' ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} /> : null)))}
  </svg>
);

/** Ore seamless button: no frame, subtle face on hover, white ring on focus. */
const SEAMLESS =
  'inline-flex min-h-11 items-center gap-2 px-3 text-base leading-5 text-white cursor-pointer outline-none hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white';

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error('Chat compound subcomponents must be used within <Chat>');
  }
  return ctx;
}

// =============================================================================
// SUB-COMPONENTS (MOBILE-FIRST & MINIMAL)
// =============================================================================

export interface ChatHeaderProps {
  title?: string;
  subtitle?: string;
  modelBadge?: string;
  onClearChat?: () => void;
  className?: string;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  title = 'AI Assistant',
  subtitle = 'Claude 3.7 Sonnet',
  modelBadge,
  onClearChat,
  className,
}) => {
  const { isSidebarOpen, setIsSidebarOpen, threads } = useChat();

  return (
    <div
      className={cn(
        // Ore popup header strip
        'mc-popup-header min-h-[47px] px-[14px] flex items-center justify-between gap-3 select-none',
        className
      )}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {threads && threads.length > 0 && (
          <button
            type="button"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="mc-button size-11 shrink-0 flex items-center justify-center md:hidden"
            aria-label="Toggle chat thread history"
          >
            <Menu className="size-6" />
          </button>
        )}

        <div className="mc-slot size-10 flex items-center justify-center text-white shrink-0">
          <Bot className="size-6" />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-base leading-5 text-white truncate">{title}</h3>
            {modelBadge && (
              <span className="mc-tag mc-tag-dark shrink-0 text-base">{modelBadge}</span>
            )}
          </div>
          {subtitle && <p className="text-base leading-5 text-[#d0d1d5] truncate">{subtitle}</p>}
        </div>
      </div>

      {onClearChat && (
        <button
          type="button"
          onClick={onClearChat}
          title="Clear messages"
          aria-label="Clear chat history"
          className="mc-button size-11 shrink-0 flex items-center justify-center"
        >
          <Trash2 className="size-6" />
        </button>
      )}
    </div>
  );
};

export interface ChatSidebarProps {
  className?: string;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({ className }) => {
  const { threads = [], activeThreadId, onSelectThread, onNewChat, isSidebarOpen, setIsSidebarOpen } = useChat();

  // Group threads by group property
  const grouped = useMemo(() => {
    const groups: Record<string, ChatConversationThread[]> = {};
    threads.forEach((t) => {
      const g = t.group || 'Today';
      if (!groups[g]) groups[g] = [];
      groups[g].push(t);
    });
    return groups;
  }, [threads]);

  return (
    <>
      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
        />
      )}

      <aside
        className={cn(
          // the game's scrolling list background, framed by a 1-GUI-px black edge
          'w-64 bg-[#313233] border-r-2 border-[#1e1e1f] flex flex-col shrink-0 transition-transform duration-200 z-50',
          'fixed inset-y-0 left-0 md:static md:translate-x-0',
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
          className
        )}
      >
        {/* New Chat Button + Mobile Close */}
        <div className="mc-popup-header min-h-[47px] px-[14px] flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onNewChat?.();
              setIsSidebarOpen(false);
            }}
            className="mc-button h-11 min-w-0 flex-1 flex items-center justify-center gap-2 px-[10px] text-base whitespace-nowrap"
          >
            <Plus className="size-6 shrink-0" />
            <span className="truncate">New Conversation</span>
          </button>
          <button
            type="button"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close sidebar"
            className="mc-button size-11 shrink-0 flex items-center justify-center md:hidden"
          >
            <X className="size-6" />
          </button>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-4 text-base">
          {(Object.entries(grouped) as [string, ChatConversationThread[]][]).map(([groupTitle, list]) => (
            <div key={groupTitle} className="space-y-1">
              <div className="px-3 pt-1 text-base leading-5 text-[#8c8d90]">
                {groupTitle}
              </div>
              {list.map((thread) => {
                const isActive = thread.id === activeThreadId;
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => {
                      onSelectThread?.(thread.id);
                      setIsSidebarOpen(false);
                    }}
                    className={cn(
                      // list row; selected = Ore navbar selected (mc-selected, no white ring).
                      // White is keyboard focus only.
                      'w-full h-11 flex items-center gap-3 px-3 text-left cursor-pointer text-base leading-5 outline-none',
                      isActive
                        ? 'mc-selected text-white'
                        : 'text-[#d0d1d5] hover:bg-[#3c3d3e] hover:text-white focus-visible:text-white focus-visible:shadow-[inset_0_0_0_2px_#ffffff]'
                    )}
                  >
                    <MessageSquare className="size-6 shrink-0" />
                    <span className="truncate">{thread.title}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </aside>
    </>
  );
};

const ChatCodeBlock: React.FC<{ language?: string; code: string }> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    copyToClipboard(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-2 border-2 border-[#1e1e1f] bg-[#1e1e1f] overflow-hidden">
      <div className="mc-popup-header flex items-center justify-between gap-2 pl-[14px] min-h-[47px] text-base leading-5">
        <span className="uppercase text-[#d0d1d5] truncate">{language || 'code'}</span>
        <button type="button" onClick={handleCopy} className={cn(SEAMLESS, 'shrink-0')}>
          {copied ? <CheckGlyph className="text-[#9ddf77]" /> : <Copy className="size-6" />}
          <span className={copied ? 'text-[#9ddf77]' : undefined}>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="px-3 pt-3 pb-2 text-base leading-5 max-w-full overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] text-white bg-[#313233] shadow-[inset_0_4px_0_0_#242425]">
        <code>{code}</code>
      </pre>
    </div>
  );
};

function renderChatMessageContent(content: string, isUser: boolean) {
  if (isUser) {
    return <div className="whitespace-pre-wrap">{content}</div>;
  }

  if (!content.includes('```')) {
    const parts = content.split(/(`[^`]+`)/g);
    return (
      <div className="whitespace-pre-wrap">
        {parts.map((part, i) => {
          if (part.startsWith('`') && part.endsWith('`')) {
            return (
              <code
                key={i}
                className="px-1 bg-[#1e1e1f] text-white text-base"
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          return part;
        })}
      </div>
    );
  }

  const chunks: Array<{ type: 'text' | 'code'; language?: string; text: string }> = [];
  const lines = content.split('\n');
  let currentText: string[] = [];
  let inCode = false;
  let codeLang = '';
  let codeLines: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().startsWith('```')) {
      if (!inCode) {
        if (currentText.length > 0) {
          chunks.push({ type: 'text', text: currentText.join('\n') });
          currentText = [];
        }
        inCode = true;
        codeLang = line.trim().replace(/^```/, '') || 'text';
        codeLines = [];
      } else {
        inCode = false;
        chunks.push({ type: 'code', language: codeLang, text: codeLines.join('\n') });
        codeLines = [];
      }
    } else if (inCode) {
      codeLines.push(line);
    } else {
      currentText.push(line);
    }
  }

  if (inCode && codeLines.length > 0) {
    chunks.push({ type: 'code', language: codeLang, text: codeLines.join('\n') });
  } else if (currentText.length > 0) {
    chunks.push({ type: 'text', text: currentText.join('\n') });
  }

  return (
    <div className="space-y-2">
      {chunks.map((chunk, idx) => {
        if (chunk.type === 'code') {
          return <ChatCodeBlock key={idx} language={chunk.language} code={chunk.text} />;
        }

        const parts = chunk.text.split(/(`[^`]+`)/g);
        return (
          <div key={idx} className="whitespace-pre-wrap">
            {parts.map((part, pIdx) => {
              if (part.startsWith('`') && part.endsWith('`')) {
                return (
                  <code
                    key={pIdx}
                    className="px-1 bg-[#1e1e1f] text-white text-base"
                  >
                    {part.slice(1, -1)}
                  </code>
                );
              }
              return part;
            })}
          </div>
        );
      })}
    </div>
  );
}

export interface ChatMessageProps {
  message: ChatMessageItem;
  onRetry?: (messageId: string) => void;
  className?: string;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, onRetry, className }) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const isAssistant = message.role === 'assistant';
  const shouldReduceMotion = useReducedMotion();

  const handleCopy = () => {
    copyToClipboard(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : SPRING_PHYSICS}
      className={cn(
        'flex gap-3 text-base leading-5',
        isUser ? 'flex-row-reverse' : 'flex-row',
        className
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          // avatar = an inventory slot holding the role icon
          'mc-slot size-10 flex items-center justify-center shrink-0 text-white'
        )}
      >
        {isUser ? <User className="size-6" /> : <Bot className="size-6" />}
      </div>

      {/* Bubble + Metadata */}
      <div className={cn('flex min-w-0 flex-col max-w-[88%] sm:max-w-[78%]', isUser ? 'items-end' : 'items-start')}>
        {/* Author / Timestamp */}
        <div className={cn('flex flex-wrap items-center gap-x-2 mb-2 text-base leading-5 text-[#b1b2b5]', isUser && 'justify-end')}>
          <span className="whitespace-nowrap">{message.author || (isUser ? 'You' : 'Assistant')}</span>
          {message.timestamp && <span className="whitespace-nowrap">· {message.timestamp}</span>}
        </div>

        {/* Message Container */}
        <div
          className={cn(
            // chat lines sit on the game's black chat backing; your own lines on a lighter grey
            // Ore surfaces: your lines on a lifted #48494a face, the assistant's in a #313233 well
            'max-w-full px-3 py-2 text-base leading-5 break-words overflow-hidden text-white border-2 border-[#1e1e1f]',
            isUser
              ? 'bg-[#48494a] shadow-[inset_0_2px_0_0_rgb(255_255_255/0.1)]'
              : 'bg-[#313233] shadow-[inset_0_4px_0_0_#242425] pt-3'
          )}
        >
          {/* Attachments inside bubble */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2 pb-2 border-b-2 border-[#1e1e1f]">
              {message.attachments.map((att) => (
                <div
                  key={att.id}
                  className="mc-tag mc-tag-dark max-w-full text-base"
                >
                  {att.type === 'image' ? (
                    <ImageIcon className="size-4 shrink-0" />
                  ) : (
                    <FileText className="size-4 shrink-0" />
                  )}
                  <span className="truncate max-w-[120px]">{att.name}</span>
                  {att.size && <span className="text-[#b1b2b5] shrink-0">({att.size})</span>}
                </div>
              ))}
            </div>
          )}

          {/* Content */}
          {renderChatMessageContent(message.content, isUser)}

          {/* Streaming cursor indicator */}
          {message.status === 'streaming' && (
            // the game's text cursor: an underscore blinking on/off (no fade)
            <motion.span
              aria-hidden="true"
              className="ml-0.5"
              animate={{ opacity: [1, 1, 0, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, ease: 'linear', times: [0, 0.5, 0.5, 1] }}
            >
              _
            </motion.span>
          )}

          {/* Error / retry state */}
          {message.status === 'failed' && (
            <div className="mc-message mt-2 flex flex-wrap items-center gap-2 text-base [--msg:#ce2727]">
              <AlertCircle className="size-6 shrink-0" />
              <span className="flex-1">Failed to send</span>
              {onRetry && (
                <button
                  type="button"
                  onClick={() => onRetry(message.id)}
                  className="mc-button h-11 px-[10px] text-base"
                >
                  Retry
                </button>
              )}
            </div>
          )}
        </div>

        {/* Action bar for assistant messages */}
        {isAssistant && message.status !== 'streaming' && (
          <div className="flex items-center mt-1">
            <button
              type="button"
              onClick={handleCopy}
              title="Copy message"
              aria-label={copied ? 'Message copied' : 'Copy message'}
              className={cn(SEAMLESS, 'text-[#d0d1d5] hover:text-white')}
            >
              {copied ? <CheckGlyph className="text-[#9ddf77]" /> : <Copy className="size-6" />}
              <span className={copied ? 'text-[#9ddf77]' : undefined}>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export interface ChatMessagesProps {
  className?: string;
  emptyPlaceholder?: React.ReactNode;
}

export const ChatMessages: React.FC<ChatMessagesProps> = ({
  className,
  emptyPlaceholder,
}) => {
  const { messages, isGenerating } = useChat();
  const paneRef = useRef<HTMLDivElement>(null);
  const opening = useRef<ChatMessageItem[] | null>(messages);
  const [trim, setTrim] = useState(0);

  // Open at the top of the thread so the first message reads from its start;
  // follow the newest message only once the conversation changes. Scrolls the
  // pane itself (never the page).
  useEffect(() => {
    if (messages === opening.current && !isGenerating) return;
    opening.current = null;
    setTrim(0);
    const pane = paneRef.current;
    if (pane && typeof pane.scrollTo === 'function') {
      pane.scrollTo({ top: pane.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isGenerating]);

  // Resting view ends on a whole line: while the thread rests at its top,
  // trim the pane's bottom edge up to the first text line it would slice
  // (the spare strip above the composer reads as padding).
  useLayoutEffect(() => {
    const pane = paneRef.current;
    if (!pane || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      if (opening.current === null || pane.scrollTop > 0) return;
      const fullBottom = pane.getBoundingClientRect().bottom + trim;
      let edge = fullBottom;
      const walker = document.createTreeWalker(pane, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      if (typeof range.getClientRects !== 'function') return; // jsdom / old engines
      // a trimmed edge can land inside a neighbouring column's line: repeat
      for (let pass = 0; pass < 4; pass++) {
        let cut = edge;
        walker.currentNode = pane;
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if (!n.textContent?.trim()) continue;
          range.selectNodeContents(n);
          for (const r of Array.from(range.getClientRects())) {
            if (r.height > 0 && r.top < edge - 1 && r.bottom > edge + 1) cut = Math.min(cut, r.top);
          }
        }
        if (cut === edge) break;
        edge = Math.floor(cut);
      }
      const next = Math.max(0, Math.round(fullBottom - edge));
      setTrim((prev) => (prev === next ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(pane);
    if (pane.parentElement) ro.observe(pane.parentElement);
    // entry motion and late fonts move lines without resizing the pane
    const t = window.setTimeout(measure, 500);
    let live = true;
    document.fonts?.ready.then(() => live && measure());
    return () => {
      live = false;
      window.clearTimeout(t);
      ro.disconnect();
    };
  });

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-base text-[#b1b2b5]">
        {emptyPlaceholder || (
          <div className="max-w-xs space-y-2">
            <div className="mc-slot size-11 flex items-center justify-center text-[#ffec72] mx-auto mb-3">
              <Sparkles className="size-6" />
            </div>
            <h4 className="text-white">Start a conversation</h4>
            <p className="text-base text-[#b1b2b5]">
              Ask anything, request component blueprints, or run interactive code analysis.
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={paneRef}
      style={trim ? { marginBottom: trim } : undefined}
      className={cn('flex-1 overflow-y-auto p-3 sm:p-5 space-y-5', className)}
    >
      {messages.map((msg) => (
        <ChatMessage key={msg.id} message={msg} />
      ))}
    </div>
  );
};

export interface ChatComposerProps {
  placeholder?: string;
  allowAttachments?: boolean;
  className?: string;
}

export const ChatComposer: React.FC<ChatComposerProps> = ({
  placeholder = 'Ask a question or type a message...',
  allowAttachments = true,
  className,
}) => {
  const { onSendMessage, isGenerating, accentColor } = useChat();
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = () => {
    if ((!input.trim() && attachments.length === 0) || isGenerating) return;
    onSendMessage(input.trim(), attachments);
    setInput('');
    setAttachments([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAtts: ChatAttachment[] = Array.from(files).map((f, i) => ({
      id: `att-${Date.now()}-${i}`,
      name: f.name,
      size: `${(f.size / 1024).toFixed(1)} KB`,
      type: f.type.startsWith('image/') ? 'image' : 'file',
    }));

    setAttachments((prev) => [...prev, ...newAtts]);
    e.target.value = '';
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  // Auto-grow textarea height up to a max
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [input]);

  return (
    <div className={cn('mc-popup-actions px-3 py-3', className)}>
      {/* Selected attachments chips */}
      <AnimatePresence>
        {attachments.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={SPRING_PHYSICS}
            className="flex flex-wrap gap-2 mb-2 overflow-hidden"
          >
            {attachments.map((att) => (
              <div
                key={att.id}
                className="mc-tag mc-tag-dark text-base"
              >
                {att.type === 'image' ? <ImageIcon className="size-4 shrink-0" /> : <FileText className="size-4 shrink-0" />}
                <span className="truncate max-w-[110px]">{att.name}</span>
                {/* 28px seamless ✕ kept inside the 32px tag (negative margins eat the padding) */}
                <button
                  type="button"
                  onClick={() => removeAttachment(att.id)}
                  aria-label={`Remove ${att.name}`}
                  className="mc-cross-button -my-[6px] -mr-[7px]"
                />
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Enclosure */}
      <div className="relative space-y-2">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={1}
          // the game's text field: black well, grey frame, white frame when focused
          className="mc-field block w-full min-h-[46px] resize-none px-3 py-[11px] text-base leading-5 text-white max-h-40"
        />

        {/* Toolbar & Send Button */}
        <div className="flex items-center justify-between gap-2 text-base">
          <div className="flex items-center gap-2 min-w-0">
            {allowAttachments && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Attach file or image"
                  aria-label="Attach file"
                  className="mc-button size-[52px] shrink-0 flex items-center justify-center"
                >
                  <Paperclip className="size-6" />
                </button>
              </>
            )}

            <span className="text-base leading-5 text-[#d0d1d5] hidden sm:inline truncate">
              Return to send, Shift+Return for newline
            </span>
          </div>

          <button
            type="button"
            onClick={handleSend}
            disabled={(!input.trim() && attachments.length === 0) || isGenerating}
            title="Send message"
            aria-label="Send message"
            data-accent={accentColor}
            className="mc-button mc-button-colored h-[52px] w-[132px] shrink-0 flex items-center justify-center gap-2 px-[10px] text-base whitespace-nowrap"
          >
            {isGenerating ? (
              <>
                <OreSpinner cell={2} />
                <span>Waiting</span>
              </>
            ) : (
              <>
                <Send className="size-6 shrink-0" />
                <span>Send</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// ROOT COMPOUND COMPONENT & STANDALONE
// =============================================================================

export interface ChatProps {
  messages: ChatMessageItem[];
  onSendMessage: (content: string, attachments?: ChatAttachment[]) => void;
  isGenerating?: boolean;
  threads?: ChatConversationThread[];
  activeThreadId?: string;
  accentColor?: string;
  onSelectThread?: (threadId: string) => void;
  onNewChat?: () => void;
  onClearChat?: () => void;
  className?: string;
  children?: React.ReactNode;
}

export const Chat: React.FC<ChatProps> = ({
  messages,
  onSendMessage,
  isGenerating = false,
  threads,
  activeThreadId,
  accentColor,
  onSelectThread,
  onNewChat,
  onClearChat,
  className,
  children,
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const contextValue: ChatContextValue = {
    messages,
    onSendMessage,
    isGenerating,
    threads,
    activeThreadId,
    accentColor,
    onSelectThread,
    onNewChat,
    isSidebarOpen,
    setIsSidebarOpen,
  };

  return (
    <ChatContext.Provider value={contextValue}>
      <div
        style={{
          fontFamily: "var(--font-sans, 'Geist', sans-serif)",
          ...(accentColor ? ({ '--accent-custom': accentColor } as React.CSSProperties) : {}),
        }}
        className={cn(
          // dark popup surface (popup/background sprite)
          // Ore popup: 1-unit #1e1e1f frame around the #373a39 body
          'relative w-full h-[500px] sm:h-[600px] flex overflow-hidden mc-popup-frame text-white',
          className
        )}
      >
        {children || (
          <>
            {threads && threads.length > 0 && <ChatSidebar />}
            <div className="flex-1 flex flex-col min-w-0">
              <ChatHeader onClearChat={onClearChat} />
              <ChatMessages />
              <ChatComposer />
            </div>
          </>
        )}
      </div>
    </ChatContext.Provider>
  );
};
