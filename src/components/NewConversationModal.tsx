"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Conversation, User } from "@/lib/types";

interface Props {
  onClose: () => void;
  onCreated: (conversation: Conversation) => void;
}

export function NewConversationModal({ onClose, onCreated }: Props) {
  const [mode, setMode] = useState<"direct" | "group">("direct");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<User[]>([]);
  const [searchStatus, setSearchStatus] = useState<
    "idle" | "loading" | "error"
  >("idle");
  const [selected, setSelected] = useState<User[]>([]);
  const [groupName, setGroupName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Debounced search-as-you-type. Same "fetch on dependency change" shape as
  // ChatWindow's message-loading effect — see note there.
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResults([]);
      setSearchStatus("idle");
      return;
    }
    setSearchStatus("loading");
    const timeout = setTimeout(() => {
      api
        .searchUsers(trimmed)
        .then((users) => {
          setResults(users);
          setSearchStatus("idle");
        })
        .catch(() => setSearchStatus("error"));
    }, 300);
    return () => clearTimeout(timeout);
  }, [query]);

  function toggleSelect(user: User) {
    setSelected((prev) =>
      prev.some((u) => u.id === user.id)
        ? prev.filter((u) => u.id !== user.id)
        : [...prev, user]
    );
  }

  async function handleStartDirect(user: User) {
    setIsSubmitting(true);
    setError(null);
    try {
      const conversation = await api.startConversation({ userId: user.id });
      onCreated(conversation);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to start chat.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCreateGroup() {
    if (!groupName.trim() || selected.length < 2) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const conversation = await api.createGroup({
        name: groupName.trim(),
        participantIds: selected.map((u) => u.id),
      });
      onCreated(conversation);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to create group."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
          <div className="flex gap-1 rounded-lg bg-neutral-100 p-1 text-sm">
            <button
              onClick={() => setMode("direct")}
              className={`rounded-md px-3 py-1 ${
                mode === "direct" ? "bg-white shadow-sm" : "text-neutral-500"
              }`}
            >
              New chat
            </button>
            <button
              onClick={() => setMode("group")}
              className={`rounded-md px-3 py-1 ${
                mode === "group" ? "bg-white shadow-sm" : "text-neutral-500"
              }`}
            >
              New group
            </button>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-700"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="p-4">
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or phone number"
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900"
          />

          {mode === "group" && selected.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {selected.map((u) => (
                <span
                  key={u.id}
                  onClick={() => toggleSelect(u)}
                  className="cursor-pointer rounded-full bg-neutral-900 px-2.5 py-1 text-xs text-white"
                >
                  {u.name} ✕
                </span>
              ))}
            </div>
          )}

          <div className="mt-3 max-h-56 overflow-y-auto">
            {searchStatus === "loading" && (
              <p className="py-4 text-center text-sm text-neutral-400">
                Searching…
              </p>
            )}
            {searchStatus === "error" && (
              <p className="py-4 text-center text-sm text-red-500">
                Search failed. Try again.
              </p>
            )}
            {searchStatus === "idle" &&
              query.trim() &&
              results.length === 0 && (
                <p className="py-4 text-center text-sm text-neutral-400">
                  No users found.
                </p>
              )}
            <ul className="divide-y divide-neutral-100">
              {results.map((u) => {
                const isSelected = selected.some((s) => s.id === u.id);
                return (
                  <li key={u.id}>
                    <button
                      disabled={isSubmitting}
                      onClick={() =>
                        mode === "direct"
                          ? handleStartDirect(u)
                          : toggleSelect(u)
                      }
                      className="flex w-full items-center justify-between px-2 py-2.5 text-left text-sm hover:bg-neutral-50 disabled:opacity-50"
                    >
                      <span>
                        <span className="font-medium text-neutral-900">
                          {u.name}
                        </span>
                        <span className="ml-2 text-neutral-400">
                          {u.phone}
                        </span>
                      </span>
                      {mode === "group" && (
                        <span
                          className={`h-4 w-4 rounded border ${
                            isSelected
                              ? "border-neutral-900 bg-neutral-900"
                              : "border-neutral-300"
                          }`}
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {mode === "group" && (
            <div className="mt-4 space-y-2 border-t border-neutral-100 pt-4">
              <input
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Group name"
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900"
              />
              <button
                onClick={handleCreateGroup}
                disabled={
                  isSubmitting || !groupName.trim() || selected.length < 2
                }
                className="w-full rounded-lg bg-neutral-900 py-2 text-sm font-medium text-white disabled:opacity-40"
              >
                {isSubmitting
                  ? "Creating…"
                  : `Create group${
                      selected.length ? ` (${selected.length + 1})` : ""
                    }`}
              </button>
              {selected.length > 0 && selected.length < 2 && (
                <p className="text-xs text-neutral-400">
                  Add at least 2 members for a group.
                </p>
              )}
            </div>
          )}

          {error && (
            <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
