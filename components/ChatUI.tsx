"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useRef, useEffect } from "react";

export function ChatUI() {
  const bottomRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex flex-col h-screen max-w-3xl mx-auto p-4">
      <header className="py-3 border-b mb-4">
        <h1 className="text-xl font-semibold">CRM Agent</h1>
      </header>

      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        {messages.length === 0 && (
          <p className="text-center text-sm text-gray-400 mt-12">
            Start a conversation with your CRM assistant.
          </p>
        )}

        {messages.map((message: UIMessage) => (
          <div
            key={message.id}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-4 py-2 text-sm ${message.role === "user"
                ? "bg-blue-500 text-white"
                : "bg-gray-100 text-gray-900"
                }`}
            >
              {message.parts.map((part, i) => {
                if (part.type === "text") {
                  return <p key={i} className="whitespace-pre-wrap">{part.text}</p>;
                }

                if (part.type.startsWith("tool-")) {
                  const toolPart = part as unknown as { state?: string };
                  const toolName = part.type.split("-").slice(1).join("-");
                  return (
                    <details key={i} className="mt-1 text-xs opacity-70">
                      <summary className="cursor-pointer font-medium">
                        Tool: {toolName} ({toolPart.state ?? "pending"})
                      </summary>
                    </details>
                  );
                }

                return null;
              })}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <MessageInput
        onSend={(text) => sendMessage({ text })}
        disabled={status === "streaming"}
      />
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
    if (ref.current) ref.current.value = "";
  };

  return (
    <div className="flex gap-2 border-t pt-4">
      <textarea
        ref={ref}
        rows={2}
        disabled={disabled}
        onKeyDown={handleKeyDown}
        placeholder="Type a message… (Enter to send, Shift+Enter for newline)"
        className="flex-1 resize-none rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
      />
      <button
        onClick={submit}
        disabled={disabled}
        className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
      >
        Send
      </button>
    </div>
  );
}
