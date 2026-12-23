"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import type { AssistantReply, ChatMessage } from "@/types/assistant";

const MAX_SAVED = 30;
const MAX_HISTORY = 12;

function newId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// Chat state of the logged-in user. The chat is kept while the browser tab stays open.
export function useAssistantChat(userId?: string) {
  const storageKey = userId ? `greenbasket_assistant_${userId}` : null;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);

  // Load the saved chat of this user
  useEffect(() => {
    if (!storageKey) {
      setMessages([]);
      setLoadedKey(null);
      return;
    }
    try {
      const raw = sessionStorage.getItem(storageKey);
      setMessages(raw ? (JSON.parse(raw) as ChatMessage[]) : []);
    } catch {
      setMessages([]);
    }
    setLoadedKey(storageKey);
  }, [storageKey]);

  // Save after every change (error messages are not saved)
  useEffect(() => {
    if (!storageKey || loadedKey !== storageKey) return;
    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify(messages.filter((message) => !message.error).slice(-MAX_SAVED))
      );
    } catch {
      // The chat still works if saving is blocked
    }
  }, [messages, storageKey, loadedKey]);

  const ask = useCallback(async (history: ChatMessage[]) => {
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

      setMessages((current) => [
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
      setMessages((current) => [
        ...current,
        { id: newId(), role: "assistant", content, error: true },
      ]);
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }, []);

  const send = useCallback(
    (text: string) => {
      const content = text.trim();
      if (!content || sendingRef.current) return;

      const next: ChatMessage[] = [
        ...messages.filter((message) => !message.error),
        { id: newId(), role: "user", content },
      ];
      setMessages(next);
      void ask(next);
    },
    [messages, ask]
  );

  // Sends the last customer message again after an error
  const retry = useCallback(() => {
    if (sendingRef.current) return;
    const base = messages.filter((message) => !message.error);
    if (base.length === 0 || base[base.length - 1].role !== "user") return;

    setMessages(base);
    void ask(base);
  }, [messages, ask]);

  const clear = useCallback(() => {
    if (!sendingRef.current) setMessages([]);
  }, []);

  return { messages, sending, send, retry, clear };
}