"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useRef, useEffect, useState } from "react";

export function ChatUI() {
  const bottomRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  const isStreaming = status === "streaming";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex flex-col h-screen bg-zinc-950">
      {/* Header */}
      <header className="shrink-0 flex items-center gap-3 px-6 py-4 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-sm">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30">
          <svg className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
          </svg>
        </div>
        <div>
          <h1 className="text-sm font-semibold text-zinc-100 leading-none">Lead Prospector</h1>
          <p className="text-xs text-zinc-500 mt-0.5">dev.js Summit 2026 · Mastra AI</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${isStreaming ? "bg-indigo-400 animate-pulse" : "bg-emerald-400"}`} />
          <span className="text-xs text-zinc-500">{isStreaming ? "Pracuję…" : "Gotowy"}</span>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
        {messages.length === 0 && <EmptyState onSend={(text) => sendMessage({ text })} />}

        {messages.map((message: UIMessage) => (
          <MessageRow key={message.id} message={message} />
        ))}

        {isStreaming && messages[messages.length - 1]?.role === "user" && (
          <ThinkingIndicator />
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="shrink-0 px-4 pb-6 pt-3 border-t border-zinc-800">
        <MessageInput
          onSend={(text) => sendMessage({ text })}
          disabled={isStreaming}
        />
      </div>
    </div>
  );
}

function EmptyState({ onSend }: { onSend: (text: string) => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[50vh] gap-4 text-center px-4">
      <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
        <svg className="w-7 h-7 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
        </svg>
      </div>
      <div>
        <p className="text-zinc-200 font-medium text-base">Znajdź leady B2B w kilka sekund.</p>
        <p className="text-zinc-500 text-sm mt-1 max-w-xs">
          Napisz jaki typ biznesu i w jakim mieście — agent zajmie się resztą.
        </p>
      </div>
      <div className="flex flex-wrap gap-2 justify-center mt-2">
        {["Znajdź barberów w Krakowie", "Szukaj salonów w Warszawie", "Co potrafisz?"].map((s) => (
          <SuggestionChip key={s} label={s} onSend={onSend} />
        ))}
      </div>
    </div>
  );
}

function SuggestionChip({ label, onSend }: { label: string; onSend: (text: string) => void }) {
  return (
    <button
      onClick={() => onSend(label)}
      className="px-3 py-1.5 rounded-full text-xs text-zinc-400 border border-zinc-700 hover:border-zinc-500 hover:text-zinc-200 transition-colors"
    >
      {label}
    </button>
  );
}

type Lead = {
  name: string;
  address: string;
  phone: string;
  website: string;
  email: string;
  icpFitNotes: string;
  scrapedAt: string;
};

function parseLeads(text: string): Lead[] {
  const results: Lead[] = [];
  const jsonBlockRegex = /```(?:json)?\s*([\s\S]*?)```/g;
  let match: RegExpExecArray | null;
  while ((match = jsonBlockRegex.exec(text)) !== null) {
    try {
      const parsed = JSON.parse(match[1].trim());
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of arr) {
        if (item && typeof item.name === "string" && (item.phone || item.email)) {
          results.push(item as Lead);
        }
      }
    } catch {
      // not JSON, skip
    }
  }
  return results;
}

function LeadCard({ lead }: { lead: Lead }) {
  return (
    <div className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 my-2 flex flex-col gap-1">
      <p className="font-semibold text-zinc-100 text-sm">{lead.name}</p>
      <p className="text-xs text-zinc-400">
        {[lead.address, lead.phone, lead.email].filter(Boolean).join(" · ")}
      </p>
      {lead.website && (
        <a
          href={lead.website}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-indigo-400 hover:text-indigo-300 truncate"
        >
          {lead.website}
        </a>
      )}
      {lead.icpFitNotes && (
        <p className="text-xs text-zinc-500 mt-0.5">{lead.icpFitNotes}</p>
      )}
    </div>
  );
}

function MessageRow({ message }: { message: UIMessage }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex gap-3 max-w-3xl mx-auto w-full ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      <div className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium ${isUser
        ? "bg-indigo-500 text-white"
        : "bg-zinc-700 text-zinc-300"
        }`}>
        {isUser ? "U" : "AI"}
      </div>

      {/* Bubble */}
      <div className={`flex flex-col gap-1 max-w-[80%] ${isUser ? "items-end" : "items-start"}`}>
        <div className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${isUser
          ? "bg-indigo-600 text-white rounded-tr-sm"
          : "bg-zinc-800 text-zinc-100 rounded-tl-sm border border-zinc-700/50"
          }`}>
          {message.parts.map((part, i) => {
            if (part.type === "text") {
              const leads = parseLeads(part.text);
              if (leads.length > 0) {
                const textWithoutBlocks = part.text.replace(/```(?:json)?[\s\S]*?```/g, "").trim();
                return (
                  <div key={i}>
                    {textWithoutBlocks && (
                      <p className="whitespace-pre-wrap mb-2">{textWithoutBlocks}</p>
                    )}
                    {leads.map((lead, j) => (
                      <LeadCard key={j} lead={lead} />
                    ))}
                  </div>
                );
              }
              return (
                <p key={i} className="whitespace-pre-wrap">
                  {part.text}
                </p>
              );
            }
            if (part.type.startsWith("tool-")) {
              const toolPart = part as unknown as { state?: string };
              const toolName = part.type.split("-").slice(1).join("-");
              return (
                <div key={i} className="mt-1.5 text-xs opacity-60 flex items-center gap-1.5">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63" />
                  </svg>
                  <span>{toolName}</span>
                  <span className="opacity-60">({toolPart.state ?? "pending"})</span>
                </div>
              );
            }
            return null;
          })}
        </div>
      </div>
    </div>
  );
}

function ThinkingIndicator() {
  return (
    <div className="flex gap-3 max-w-3xl mx-auto w-full">
      <div className="shrink-0 w-7 h-7 rounded-full bg-zinc-700 text-zinc-300 flex items-center justify-center text-xs font-medium">
        AI
      </div>
      <div className="bg-zinc-800 border border-zinc-700/50 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1.5 items-center">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

function MessageInput({
  onSend,
  disabled,
}: {
  onSend: (text: string) => void;
  disabled: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [hasText, setHasText] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const submit = () => {
    const text = ref.current?.value.trim();
    if (!text) return;
    onSend(text);
    if (ref.current) {
      ref.current.value = "";
      setHasText(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto w-full">
      <div className="flex gap-2 items-end bg-zinc-900 border border-zinc-700 rounded-2xl px-4 py-3 focus-within:border-indigo-500/60 transition-colors">
        <textarea
          ref={ref}
          rows={1}
          disabled={disabled}
          onKeyDown={handleKeyDown}
          onChange={(e) => setHasText(e.target.value.trim().length > 0)}
          placeholder="Message…"
          className="flex-1 resize-none bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none disabled:opacity-40 max-h-40 leading-relaxed"
          style={{ fieldSizing: "content" } as React.CSSProperties}
        />
        <button
          onClick={submit}
          disabled={disabled || !hasText}
          className="shrink-0 w-8 h-8 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
        >
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
          </svg>
        </button>
      </div>
      <p className="text-center text-xs text-zinc-600 mt-2">
        Enter to send · Shift+Enter for newline
      </p>
    </div>
  );
}
