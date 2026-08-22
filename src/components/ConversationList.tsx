"use client";

import { format } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import type { Conversation } from "@/lib/types";

interface Props {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (conversation: Conversation) => void;
  status: "loading" | "error" | "ready";
  onRetry: () => void;
}

export function ConversationList({
  conversations,
  activeId,
  onSelect,
  status,
  onRetry,
}: Props) {
  const { user } = useAuth();

  if (status === "loading") {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-neutral-400">
        Loading conversations…
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 text-center text-sm text-red-500">
        <p>Couldn&apos;t load conversations.</p>
        <button
          onClick={onRetry}
          className="rounded-md border border-red-200 px-3 py-1 text-xs hover:bg-red-50"
        >
          Retry
        </button>
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center px-4 text-center text-sm text-neutral-400">
        No conversations yet. Search for someone to start chatting.
      </div>
    );
  }

  return (
    <ul className="flex-1 overflow-y-auto">
      {conversations.map((c) => {
        const participants = c.participants ?? [];
        const title =
          c.type === "group"
            ? c.name || "Group"
            : participants.find((p) => p.id !== user?.id)?.name || "Unknown";
        const preview = c.lastMessage?.text || "No messages yet";
        const time = c.lastMessage
          ? (() => {
              try {
                return format(new Date(c.lastMessage.createdAt), "h:mm a");
              } catch {
                return "";
              }
            })()
          : "";

        return (
          <li key={c.id}>
            <button
              onClick={() => onSelect(c)}
              className={`flex w-full flex-col gap-0.5 border-b border-neutral-100 px-4 py-3 text-left transition hover:bg-neutral-100 ${
                activeId === c.id ? "bg-neutral-100" : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="truncate font-medium text-neutral-900">
                  {c.type === "group" ? "👥 " : ""}
                  {title}
                </span>
                {time && (
                  <span className="shrink-0 text-[11px] text-neutral-400">
                    {time}
                  </span>
                )}
              </div>
              <span className="truncate text-xs text-neutral-500">
                {preview}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}