"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { api, ApiError, normalizeIds } from "@/lib/api";
import { getSocket } from "@/lib/socket";
import { useAuth } from "@/contexts/AuthContext";
import type { Conversation, Message } from "@/lib/types";
import { MessageBubble } from "./MessageBubble";
import { MessageInput } from "./MessageInput";

interface Props {
  conversation: Conversation;
}

// How close to the bottom (px) counts as "at the bottom" for auto-scroll purposes.
const NEAR_BOTTOM_THRESHOLD = 80;

export function ChatWindow({ conversation }: Props) {
  const { user, token } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">(
    "loading"
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [hasNewBelow, setHasNewBelow] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
    setHasNewBelow(false);
  }, []);

  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom < NEAR_BOTTOM_THRESHOLD;
    isNearBottomRef.current = nearBottom;
    if (nearBottom) setHasNewBelow(false);
  }

  // Load message history whenever the active conversation changes. This
  // resets state before an async fetch, which is the standard "fetch on
  // dependency change" pattern — the set-state-in-effect rule flags it, but
  // there's no render-time alternative for this.
  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStatus("loading");
    setErrorMessage(null);
    setMessages([]);

    api
      .getMessages(conversation.id)
      .then((data) => {
        if (cancelled) return;
        setMessages(data);
        setStatus("ready");
        // Jump to bottom instantly on initial load (no animation).
        requestAnimationFrame(() => scrollToBottom("auto"));
      })
      .catch((err) => {
        if (cancelled) return;
        setErrorMessage(
          err instanceof ApiError ? err.message : "Failed to load messages."
        );
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [conversation.id, scrollToBottom]);

  // Real-time: listen for new messages on this conversation.
  useEffect(() => {
    if (!token) return;
    const socket = getSocket(token);

    function handleNewMessage(raw: Message) {
      const message = normalizeIds<Message>(raw);
      if (message.conversationId !== conversation.id) return;
      setMessages((prev) => [...prev, message]);

      if (isNearBottomRef.current) {
        requestAnimationFrame(() => scrollToBottom("smooth"));
      } else {
        setHasNewBelow(true);
      }
    }

    socket.on("message:new", handleNewMessage);
    return () => {
      socket.off("message:new", handleNewMessage);
    };
  }, [conversation.id, token, scrollToBottom]);

  async function handleSend(text: string) {
    setIsSending(true);
    try {
      const socket = token ? getSocket(token) : null;
      if (socket?.connected) {
        // Prefer the socket for send-latency; server should echo back via
        // message:new (or the ack) so we don't optimistically duplicate.
        socket.emit("message:send", { conversationId: conversation.id, text });
      } else {
        const message = await api.sendMessage({
          conversationId: conversation.id,
          text,
        });
        setMessages((prev) => [...prev, message]);
      }
      requestAnimationFrame(() => scrollToBottom("smooth"));
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError ? err.message : "Failed to send message."
      );
    } finally {
      setIsSending(false);
    }
  }

  const title =
    conversation.type === "group"
      ? conversation.name || "Group"
      : conversation.participants.find((p) => p.id !== user?.id)?.name ||
        "Conversation";

  return (
    <div className="flex h-full flex-1 flex-col">
      <div className="border-b border-neutral-200 bg-white px-4 py-3">
        <h2 className="font-medium text-neutral-900">{title}</h2>
        {conversation.type === "group" && (
          <p className="text-xs text-neutral-500">
            {conversation.participants.length} members
          </p>
        )}
      </div>

      <div className="relative flex-1 overflow-hidden">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="h-full space-y-2 overflow-y-auto px-4 py-4"
      >
        {status === "loading" && (
          <div className="flex h-full items-center justify-center text-sm text-neutral-400">
            Loading messages…
          </div>
        )}

        {status === "error" && (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-red-500">
            <p>{errorMessage}</p>
            <button
              onClick={() => {
                setStatus("loading");
                api
                  .getMessages(conversation.id)
                  .then((data) => {
                    setMessages(data);
                    setStatus("ready");
                  })
                  .catch(() => setStatus("error"));
              }}
              className="rounded-md border border-red-200 px-3 py-1 text-xs hover:bg-red-50"
            >
              Retry
            </button>
          </div>
        )}

        {status === "ready" && messages.length === 0 && (
          <div className="flex h-full items-center justify-center text-sm text-neutral-400">
            No messages yet — say hi 👋
          </div>
        )}

        {status === "ready" &&
          messages.map((m, idx) => {
            const prev = messages[idx - 1];
            const showSenderName =
              conversation.type === "group" &&
              (!prev || prev.senderId !== m.senderId);
            const sender = conversation.participants.find(
              (p) => p.id === m.senderId
            );
            return (
              <MessageBubble
                key={m.id}
                message={m}
                isOwn={m.senderId === user?.id}
                senderName={sender?.name}
                showSenderName={showSenderName}
              />
            );
          })}
      </div>

      {hasNewBelow && (
        <button
          onClick={() => scrollToBottom("smooth")}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-neutral-900 px-4 py-1.5 text-xs font-medium text-white shadow-lg"
        >
          ↓ New messages
        </button>
      )}
      </div>

      <MessageInput onSend={handleSend} disabled={isSending} />
    </div>
  );
}