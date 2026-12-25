"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import type { AssistantReply, ChatMessage } from "@/types/assistant";

const MAX_SAVED = 30;
const MAX_HISTORY = 12;
const NO_MESSAGES: ChatMessage[] = [];

// The chat together with the key of the user it belongs to
type ChatState = { key: string | null; messages: ChatMessage[] };

function newId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function readMessages(key: string): ChatMessage[] {
  try {
    const raw = sessionStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as ChatMessage[]) : [];
  } catch {
    return [];
  }
}

// Chat state of the logged-in user. The chat is kept while the browser tab stays open.
export function useAssistantChat(userId?: string) {
  const storageKey = userId ? `greenbasket_assistant_${userId}` : null;

  const [state, setState] = useState<ChatState>({ key: null, messages: [] });
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);

  // When a user logs in or out, the matching saved chat is loaded.
  // React allows this while rendering, so no effect is needed.
  if (state.key !== storageKey) {
    setState({ key: storageKey, messages: storageKey ? readMessages(storageKey) : [] });
  }

  const messages = state.key === storageKey ? state.messages : NO_MESSAGES;

  // Save after every change (error messages are not saved)
  useEffect(() => {
    if (!storageKey || state.key !== storageKey) return;
    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify(state.messages.filter((message) => !message.error).slice(-MAX_SAVED))
      );
    } catch {
      // The chat still works if saving is blocked
    }
  }, [state, storageKey]);

  const update = useCallback((change: (current: ChatMessage[]) => ChatMessage[]) => {
    setState((prev) => ({ ...prev, messages: change(prev.messages) }));
  }, []);

  const ask = useCallback(
    async (history: ChatMessage[]) => {
      sendingRef.current = true;
      setSending(true);

      try {
        const payload = history
          .filter((message) => !message.error)
          .slice(-MAX_HISTORY)
          .map(({ role, content }) => ({ role, content }));

        const data = await apiFetch<AssistantReply>("/api/assistant/chat", {
          method: "POST",
          body: { messages: payload },
        });

        update((current) => [
          ...current,
          {
            id: newId(),
            role: "assistant",
            content: data.reply,
            products: data.products,
            followUps: data.followUps,
          },
        ]);
      } catch (error) {
        const content =
          error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
        update((current) => [
          ...current,
          { id: newId(), role: "assistant", content, error: true },
        ]);
      } finally {
        sendingRef.current = false;
        setSending(false);
      }
    },
    [update]
  );

  const send = useCallback(
    (text: string) => {
      const content = text.trim();
      if (!content || sendingRef.current) return;

      const next: ChatMessage[] = [
        ...messages.filter((message) => !message.error),
        { id: newId(), role: "user", content },
      ];
      update(() => next);
      void ask(next);
    },
    [messages, ask, update]
  );

  // Sends the last customer message again after an error
  const retry = useCallback(() => {
    if (sendingRef.current) return;
    const base = messages.filter((message) => !message.error);
    if (base.length === 0 || base[base.length - 1].role !== "user") return;

    update(() => base);
    void ask(base);
  }, [messages, ask, update]);

  const clear = useCallback(() => {
    if (!sendingRef.current) update(() => []);
  }, [update]);

  return { messages, sending, send, retry, clear };
}