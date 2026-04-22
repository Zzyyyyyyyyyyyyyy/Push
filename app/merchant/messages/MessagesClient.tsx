'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { EmptyState, PageHeader } from '@/components/merchant/shared';
import type { Message, Thread } from '@/lib/messaging/types';
import './messages.css';

type ThreadWithMessages = Thread & { messages: Message[] };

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

async function fetchThread(threadId: string): Promise<ThreadWithMessages> {
  const response = await fetch(`/api/merchant/messages/threads/${threadId}`, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error('Failed to load thread');
  }

  return response.json();
}

export default function MessagesClient({ initialThreads }: { initialThreads: Thread[] }) {
  const [threads, setThreads] = useState<Thread[]>(initialThreads);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(initialThreads[0]?.id ?? null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoadingMessages, setIsLoadingMessages] = useState(initialThreads.length > 0);

  useEffect(() => {
    if (!activeThreadId) {
      setMessages([]);
      setIsLoadingMessages(false);
      return;
    }

    let cancelled = false;
    setIsLoadingMessages(true);

    fetchThread(activeThreadId)
      .then((thread) => {
        if (cancelled) {
          return;
        }

        setMessages(thread.messages);
        setThreads((prev) =>
          prev.map((item) =>
            item.id === thread.id
              ? {
                  ...item,
                  participants: thread.participants,
                  campaignId: thread.campaignId,
                  campaignTitle: thread.campaignTitle,
                  lastMessage: thread.lastMessage,
                  unreadCount: 0,
                  updatedAt: thread.updatedAt,
                }
              : item,
          ),
        );
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingMessages(false);
        }
      });

    fetch(`/api/merchant/messages/threads/${activeThreadId}/read`, {
      method: 'PATCH',
    }).then(() => {
      if (!cancelled) {
        setThreads((prev) => prev.map((thread) => (thread.id === activeThreadId ? { ...thread, unreadCount: 0 } : thread)));
      }
    });

    return () => {
      cancelled = true;
    };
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

    const response = await fetch(`/api/merchant/messages/threads/${activeThreadId}/messages`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        content: trimmed,
      }),
    });

    if (!response.ok) {
      return;
    }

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
    <section className="msg-page">
      <PageHeader
        eyebrow="DIRECT"
        title="Messages"
        subtitle="Chat with creators about campaigns, disputes, and approvals."
        action={<button className="btn-primary">New message</button>}
      />

      {threads.length === 0 ? (
        <div className="msg-empty-wrap">
          <EmptyState title="No conversations yet" description="Message a creator from their applicant card." />
        </div>
      ) : (
        <div className="msg-layout">
          <aside className="msg-sidebar" aria-label="Conversation list">
            {threads.map((thread) => {
              const other = thread.participants.find((participant) => participant.role !== 'merchant') ?? {
                name: 'Unknown creator',
                avatar: '',
              };
              const active = thread.id === activeThreadId;

              return (
                <button
                  key={thread.id}
                  className={`msg-thread ${active ? 'msg-thread--active' : ''}`}
                  type="button"
                  onClick={() => setActiveThreadId(thread.id)}
                >
                  {other.avatar ? <img className="msg-avatar" src={other.avatar} alt={other.name} /> : <div className="msg-avatar" aria-hidden="true" />}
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
              <h2>{activeThread?.participants.find((participant) => participant.role !== 'merchant')?.name ?? 'Conversation'}</h2>
            </header>

            {isLoadingMessages ? (
              <div className="msg-loading">Loading conversation...</div>
            ) : (
              <div className="msg-bubbles">
                {messages.map((message) => {
                  const own = message.senderRole === 'merchant';

                  return (
                    <article key={message.id} className={`msg-bubble ${own ? 'msg-bubble--own' : 'msg-bubble--other'}`}>
                      <p>{message.content}</p>
                      <time>{formatTime(message.createdAt)}</time>
                    </article>
                  );
                })}
              </div>
            )}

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
