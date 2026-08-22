"use client";

import { useEffect, useState, useCallback } from "react";
import { api, normalizeIds } from "@/lib/api";
import { getSocket } from "@/lib/socket";
import { useAuth } from "@/contexts/AuthContext";
import type { Conversation } from "@/lib/types";
import { ConversationList } from "@/components/ConversationList";
import { ChatWindow } from "@/components/ChatWindow";
import { NewConversationModal } from "@/components/NewConversationModal";

export default function ChatPage() {
  const { user, token, logout } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">(
    "loading"
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const loadConversations = useCallback(() => {
    setStatus("loading");
    api
      .listConversations()
      .then((data) => {
        setConversations(data);
        setStatus("ready");
        setActiveId((current) => current ?? data[0]?.id ?? null);
      })
      .catch(() => setStatus("error"));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadConversations();
  }, [loadConversations]);

  // Keep the sidebar in sync with group changes (created, renamed, membership).
  useEffect(() => {
    if (!token) return;
    const socket = getSocket(token);

    function handleConversationUpdated(raw: Conversation) {
      const updated = normalizeIds<Conversation>(raw);
      setConversations((prev) => {
        const exists = prev.some((c) => c.id === updated.id);
        if (exists) {
          return prev.map((c) => (c.id === updated.id ? updated : c));
        }
        return [updated, ...prev];
      });
    }

    socket.on("conversation:updated", handleConversationUpdated);
    return () => {
      socket.off("conversation:updated", handleConversationUpdated);
    };
  }, [token]);

  function handleCreated(conversation: Conversation) {
    setConversations((prev) => {
      const exists = prev.some((c) => c.id === conversation.id);
      return exists ? prev : [conversation, ...prev];
    });
    setActiveId(conversation.id);
    setShowModal(false);
  }

  const activeConversation = conversations.find((c) => c.id === activeId);

  return (
    <main className="flex flex-1 overflow-hidden">
      <aside className="flex w-full max-w-xs flex-col border-r border-neutral-200 bg-white">
        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-neutral-900">
              {user?.name}
            </p>
            <p className="text-xs text-neutral-400">{user?.phone}</p>
          </div>
          <button
            onClick={logout}
            className="text-xs text-neutral-400 hover:text-neutral-700"
          >
            Log out
          </button>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="m-3 rounded-lg bg-neutral-900 py-2 text-sm font-medium text-white hover:bg-neutral-700"
        >
          + New conversation
        </button>

        <ConversationList
          conversations={conversations}
          activeId={activeId}
          onSelect={(c) => setActiveId(c.id)}
          status={status}
          onRetry={loadConversations}
        />
      </aside>

      <section className="flex flex-1 flex-col bg-neutral-50">
        {activeConversation ? (
          <ChatWindow
            key={activeConversation.id}
            conversation={activeConversation}
          />
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm text-neutral-400">
            Select a conversation, or start a new one.
          </div>
        )}
      </section>

      {showModal && (
        <NewConversationModal
          onClose={() => setShowModal(false)}
          onCreated={handleCreated}
        />
      )}
    </main>
  );
}