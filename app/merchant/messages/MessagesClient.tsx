'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { EmptyState, PageHeader } from '@/components/merchant/shared';
import { api } from '@/lib/messaging/api-client';
import type { Message, Thread } from '@/lib/messaging/types';
import './messages.css';

const MERCHANT_ID = 'demo-merchant-001';
const MERCHANT_NAME = 'Blank Street Coffee';
const MERCHANT_AVATAR = 'https://api.dicebear.com/7.x/initials/svg?seed=BSC';

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function relativeTime(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export default function MessagesClient() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    api.messages.listThreads('merchant', MERCHANT_ID).then((items) => {
      if (!mounted) {
        return;
      }
      setThreads(items);
      setActiveThreadId(items[0]?.id ?? null);
      setReady(true);
    });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!activeThreadId) {
      setMessages([]);
      return;
    }

    api.messages.getMessages(activeThreadId).then((result) => {
      setMessages(result.messages);
    });
    api.messages.markRead(activeThreadId, MERCHANT_ID).then(() => {
      setThreads((prev) => prev.map((t) => (t.id === activeThreadId ? { ...t, unreadCount: 0 } : t)));
    });
  }, [activeThreadId]);

  const activeThread = useMemo(
    () => threads.find((thread) => thread.id === activeThreadId) ?? null,
    [activeThreadId, threads],
  );

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed = inputValue.trim();
    if (!trimmed || !activeThreadId) {
      return;
    }

    await api.messages.sendMessage(
      {
        threadId: activeThreadId,
        content: trimmed,
      },
      MERCHANT_ID,
      'merchant',
    );

    const result = await api.messages.getMessages(activeThreadId);
    setMessages(result.messages);
    setThreads((prev) =>
      prev.map((thread) =>
        thread.id === activeThreadId
          ? {
              ...thread,
              lastMessage: {
                content: trimmed,
                createdAt: new Date().toISOString(),
                senderId: MERCHANT_ID,
              },
              updatedAt: new Date().toISOString(),
            }
          : thread,
      ),
    );
    setInputValue('');
  };

  return (
    <section className="msg-page">
      <PageHeader
        eyebrow="DIRECT"
        title="Messages"
        subtitle="Chat with creators about campaigns, disputes, and approvals."
        action={<button className="btn-primary">New message</button>}
      />

      {!ready ? (
        <div className="msg-loading">Loading conversations...</div>
      ) : threads.length === 0 ? (
        <div className="msg-empty-wrap">
          <EmptyState title="No conversations" description="Reach out to creators to start a thread." />
        </div>
      ) : (
        <div className="msg-layout">
          <aside className="msg-sidebar" aria-label="Conversation list">
            {threads.map((thread) => {
              const other = thread.participants.find((p) => p.userId !== MERCHANT_ID) ?? {
                name: 'Unknown creator',
                avatar: MERCHANT_AVATAR,
              };
              const active = thread.id === activeThreadId;

              return (
                <button
                  key={thread.id}
                  className={`msg-thread ${active ? 'msg-thread--active' : ''}`}
                  type="button"
                  onClick={() => setActiveThreadId(thread.id)}
                >
                  <img className="msg-avatar" src={other.avatar} alt={other.name} />
                  <div className="msg-thread-body">
                    <div className="msg-thread-top">
                      <span className="msg-name">{other.name}</span>
                      <span className="msg-time">{relativeTime(thread.updatedAt)}</span>
                    </div>
                    <div className="msg-thread-bottom">
                      <span className="msg-preview">{thread.lastMessage.content}</span>
                      {thread.unreadCount > 0 ? <span className="msg-unread">{thread.unreadCount}</span> : null}
                    </div>
                  </div>
                </button>
              );
            })}
          </aside>

          <section className="msg-chat" aria-label="Chat window">
            <header className="msg-chat-head">
              <h2>{activeThread?.participants.find((p) => p.userId !== MERCHANT_ID)?.name ?? MERCHANT_NAME}</h2>
            </header>

            <div className="msg-bubbles">
              {messages.map((message) => {
                const own = message.senderId === MERCHANT_ID;

                return (
                  <article key={message.id} className={`msg-bubble ${own ? 'msg-bubble--own' : 'msg-bubble--other'}`}>
                    <p>{message.content}</p>
                    <time>{formatTime(message.createdAt)}</time>
                  </article>
                );
              })}
            </div>

            <form className="msg-input-row" onSubmit={handleSend}>
              <input
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                placeholder="Type a message..."
                aria-label="Message input"
              />
              <button type="submit" className="msg-send">
                Send
              </button>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
