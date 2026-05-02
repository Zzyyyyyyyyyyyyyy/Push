'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { EmptyState } from '@/components/merchant/shared';
import type { Message, Thread } from '@/lib/messaging/types';
import { MOCK_MESSAGES } from '@/lib/messaging/mock-threads';
import './messages.css';

const USE_MOCK =
  typeof process !== 'undefined' && process.env.NEXT_PUBLIC_USE_MOCK === '1';

// Local demo merchant ID — same as in page.tsx; messages from this user
// render on the right side as "own" bubbles.
const DEMO_MERCHANT_ID = 'demo-merchant-001';

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function relativeDay(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
  if (sameDay) return formatTime(iso);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();
  if (isYesterday) return 'Yesterday';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function loadMessagesMock(threadId: string): Message[] {
  return MOCK_MESSAGES[threadId] ?? [];
}

async function fetchThreadMessages(threadId: string): Promise<Message[]> {
  if (USE_MOCK) {
    // Mock mode: skip API; messages live in lib/messaging/mock-threads.ts.
    return loadMessagesMock(threadId);
  }
  const response = await fetch(
    `/api/merchant/messages/threads/${threadId}`,
    { cache: 'no-store' },
  );
  if (!response.ok) throw new Error('Failed to load thread');
  const data = await response.json();
  return data.messages ?? [];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return `${parts[0]?.[0] ?? ''}${parts[1]?.[0] ?? ''}`.toUpperCase();
}

export default function MessagesClient({
  initialThreads,
}: {
  initialThreads: Thread[];
}) {
  const [threads, setThreads] = useState<Thread[]>(initialThreads);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(
    initialThreads[0]?.id ?? null,
  );
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoadingMessages, setIsLoadingMessages] = useState(
    initialThreads.length > 0,
  );
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!activeThreadId) {
      setMessages([]);
      setIsLoadingMessages(false);
      return;
    }

    let cancelled = false;
    setIsLoadingMessages(true);

    fetchThreadMessages(activeThreadId)
      .then((nextMessages) => {
        if (cancelled) return;
        setMessages(nextMessages);
        setThreads((prev) =>
          prev.map((thread) =>
            thread.id === activeThreadId
              ? { ...thread, unreadCount: 0 }
              : thread,
          ),
        );
      })
      .catch(() => {
        if (!cancelled) setMessages([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingMessages(false);
      });

    if (!USE_MOCK) {
      void fetch(`/api/merchant/messages/threads/${activeThreadId}/read`, {
        method: 'PATCH',
      });
    }

    return () => {
      cancelled = true;
    };
  }, [activeThreadId]);

  const filteredThreads = useMemo(() => {
    if (!searchQuery.trim()) return threads;
    const q = searchQuery.trim().toLowerCase();
    return threads.filter((thread) => {
      const otherName = thread.participants
        .find((p) => p.role !== 'merchant')
        ?.name.toLowerCase();
      const lastMessage = thread.lastMessage.content.toLowerCase();
      const campaign = thread.campaignTitle?.toLowerCase() ?? '';
      return (
        (otherName?.includes(q) ?? false) ||
        lastMessage.includes(q) ||
        campaign.includes(q)
      );
    });
  }, [threads, searchQuery]);

  const activeThread = useMemo(
    () => threads.find((thread) => thread.id === activeThreadId) ?? null,
    [activeThreadId, threads],
  );

  const otherParticipant = useMemo(
    () =>
      activeThread?.participants.find((p) => p.role !== 'merchant') ?? null,
    [activeThread],
  );

  const totalUnread = useMemo(
    () => threads.reduce((sum, t) => sum + t.unreadCount, 0),
    [threads],
  );

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed = inputValue.trim();
    if (!trimmed || !activeThreadId) return;

    if (USE_MOCK) {
      // Mock mode: append optimistic message locally; no backend.
      const optimistic: Message = {
        id: `mock-${Date.now()}`,
        threadId: activeThreadId,
        senderId: DEMO_MERCHANT_ID,
        senderRole: 'merchant',
        content: trimmed,
        contentType: 'text',
        attachments: [],
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, optimistic]);
      setThreads((prev) =>
        prev.map((thread) =>
          thread.id === activeThreadId
            ? {
                ...thread,
                lastMessage: {
                  content: trimmed,
                  createdAt: optimistic.createdAt,
                  senderId: optimistic.senderId,
                },
                updatedAt: optimistic.createdAt,
              }
            : thread,
        ),
      );
      setInputValue('');
      return;
    }

    const response = await fetch(
      `/api/merchant/messages/threads/${activeThreadId}/messages`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ content: trimmed }),
      },
    );

    if (!response.ok) return;

    const createdMessage = (await response.json()) as Message;
    setMessages((prev) => [...prev, createdMessage]);
    setThreads((prev) =>
      prev.map((thread) =>
        thread.id === activeThreadId
          ? {
              ...thread,
              lastMessage: {
                content: trimmed,
                createdAt: new Date().toISOString(),
                senderId: createdMessage.senderId,
              },
              updatedAt: new Date().toISOString(),
            }
          : thread,
      ),
    );
    setInputValue('');
  };

  return (
    <div className="msg-page">
      <header className="msg-top-bar">
        <div className="msg-top-bar-title">
          <p className="msg-top-bar-eyebrow">Direct</p>
          <h1 className="msg-top-bar-h1">Messages</h1>
          <span className="msg-top-bar-count">
            {threads.length} conversations
            {totalUnread > 0 ? ` · ${totalUnread} unread` : ''}
          </span>
        </div>

        <label className="msg-search">
          <span className="msg-search-icon" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none">
              <circle cx="7" cy="7" r="5" />
              <path d="m11 11 3 3" />
            </svg>
          </span>
          <input
            type="search"
            className="msg-search-input"
            placeholder="Search conversations"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </label>
      </header>

      {threads.length === 0 ? (
        <div className="msg-empty-wrap">
          <EmptyState
            title="No conversations yet"
            description="Open an applicant and tap Message to start a thread."
            ctaLabel="View applicants"
            ctaHref="/merchant/applicants"
          />
        </div>
      ) : (
        <div
          className={`msg-layout ${activeThreadId ? 'msg-layout--chat-only' : 'msg-layout--list-only'}`}
        >
          {/* Conversation list (left) */}
          <aside className="msg-sidebar" aria-label="Conversation list">
            {filteredThreads.length === 0 ? (
              <p className="msg-no-match">No conversations match.</p>
            ) : (
              filteredThreads.map((thread) => {
                const other =
                  thread.participants.find((p) => p.role !== 'merchant') ??
                  null;
                const active = thread.id === activeThreadId;
                const isUnread = thread.unreadCount > 0;
                const lastSenderIsSelf =
                  thread.lastMessage.senderId === DEMO_MERCHANT_ID;

                return (
                  <button
                    key={thread.id}
                    className={`msg-thread${active ? ' msg-thread--active' : ''}${
                      isUnread ? ' msg-thread--unread' : ''
                    }`}
                    type="button"
                    onClick={() => setActiveThreadId(thread.id)}
                  >
                    <div className="msg-thread-avatar" aria-hidden="true">
                      {other?.avatar ? (
                        <img src={other.avatar} alt="" loading="lazy" />
                      ) : (
                        <span>{getInitials(other?.name ?? 'NA')}</span>
                      )}
                      {isUnread ? <span className="msg-thread-dot" /> : null}
                    </div>
                    <div className="msg-thread-body">
                      <div className="msg-thread-top">
                        <span className="msg-thread-name">
                          {other?.name ?? 'Unknown'}
                        </span>
                        <span className="msg-thread-time">
                          {relativeDay(thread.updatedAt)}
                        </span>
                      </div>
                      <p className="msg-thread-preview">
                        {lastSenderIsSelf ? 'You: ' : ''}
                        {thread.lastMessage.content}
                      </p>
                      {thread.campaignTitle ? (
                        <p className="msg-thread-campaign">
                          {thread.campaignTitle}
                        </p>
                      ) : null}
                    </div>
                  </button>
                );
              })
            )}
          </aside>

          {/* Active thread (right) */}
          <section className="msg-chat" aria-label="Chat window">
            {activeThread ? (
              <>
                <header className="msg-chat-head">
                  <button
                    type="button"
                    className="msg-chat-back"
                    onClick={() => setActiveThreadId(null)}
                    aria-label="Back to conversations"
                  >
                    <svg
                      viewBox="0 0 16 16"
                      width="16"
                      height="16"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path d="M10 4 6 8l4 4" />
                    </svg>
                  </button>
                  <div className="msg-chat-head-avatar" aria-hidden="true">
                    {otherParticipant?.avatar ? (
                      <img src={otherParticipant.avatar} alt="" loading="lazy" />
                    ) : (
                      <span>
                        {getInitials(otherParticipant?.name ?? 'NA')}
                      </span>
                    )}
                  </div>
                  <div className="msg-chat-head-text">
                    <h2 className="msg-chat-head-name">
                      {otherParticipant?.name ?? 'Conversation'}
                    </h2>
                    {activeThread.campaignTitle ? (
                      <p className="msg-chat-head-meta">
                        {activeThread.campaignTitle}
                      </p>
                    ) : null}
                  </div>
                </header>

                <div className="msg-bubbles">
                  {isLoadingMessages ? (
                    <p className="msg-loading">Loading conversation…</p>
                  ) : messages.length === 0 ? (
                    <p className="msg-loading">No messages yet — say hello!</p>
                  ) : (
                    messages.map((message) => {
                      const own = message.senderRole === 'merchant';
                      return (
                        <article
                          key={message.id}
                          className={`msg-bubble${own ? ' msg-bubble--own' : ''}`}
                        >
                          <p className="msg-bubble-text">{message.content}</p>
                          <time
                            className="msg-bubble-time"
                            dateTime={message.createdAt}
                          >
                            {formatTime(message.createdAt)}
                          </time>
                        </article>
                      );
                    })
                  )}
                </div>

                <form className="msg-composer" onSubmit={handleSend}>
                  <input
                    className="msg-composer-input"
                    value={inputValue}
                    onChange={(event) => setInputValue(event.target.value)}
                    placeholder="Type a message…"
                    aria-label="Message input"
                  />
                  <button
                    type="submit"
                    className="msg-composer-send"
                    disabled={!inputValue.trim()}
                    aria-label="Send message"
                  >
                    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path
                        d="M2 8 14 2 8.5 14 7 9 2 8Z"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </form>
              </>
            ) : (
              <div className="msg-chat-empty">
                <EmptyState
                  title="No conversation selected"
                  description="Pick a thread from the list to read messages."
                />
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
