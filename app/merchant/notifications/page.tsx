'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { EmptyState, FilterTabs, PageHeader } from '@/components/merchant/shared';
import { api, type Notification as MerchantNotification } from '@/lib/data/api-client';
import './notifications.css';

type NotificationFilter = 'all' | 'unread';
type NotificationGroup = 'TODAY' | 'YESTERDAY' | 'EARLIER';

const FILTER_TABS = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
] as const;

const GROUP_LABELS: Record<NotificationGroup, string> = {
  TODAY: 'Today',
  YESTERDAY: 'Yesterday',
  EARLIER: 'Earlier',
};

function formatTimestamp(value: string): string {
  return new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function getGroupLabel(value: string): NotificationGroup {
  const target = new Date(value);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterday = today - 86_400_000;
  const targetDay = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();

  if (targetDay === today) {
    return 'TODAY';
  }

  if (targetDay === yesterday) {
    return 'YESTERDAY';
  }

  return 'EARLIER';
}

export default function MerchantNotificationsPage() {
  const [notifications, setNotifications] = useState<MerchantNotification[]>([]);
  const [filter, setFilter] = useState<NotificationFilter>('all');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api.merchant.notifications.list().then((result) => {
      if (!active) {
        return;
      }

      if (result.ok) {
        setNotifications(result.data);
        return;
      }

      setError(result.error);
    });

    return () => {
      active = false;
    };
  }, []);

  const filteredNotifications = useMemo(() => {
    if (filter === 'unread') {
      return notifications.filter((notification) => !notification.read_at);
    }

    return notifications;
  }, [filter, notifications]);

  const groupedNotifications = useMemo(() => {
    const groups: Record<NotificationGroup, MerchantNotification[]> = {
      TODAY: [],
      YESTERDAY: [],
      EARLIER: [],
    };

    for (const notification of filteredNotifications) {
      groups[getGroupLabel(notification.created_at)].push(notification);
    }

    return groups;
  }, [filteredNotifications]);

  async function handleMarkRead(notification: MerchantNotification) {
    if (notification.read_at) {
      return;
    }

    const optimisticReadAt = new Date().toISOString();
    setNotifications((current) =>
      current.map((item) => (item.id === notification.id ? { ...item, read_at: optimisticReadAt } : item)),
    );

    const result = await api.merchant.notifications.markRead(notification.id);

    if (result.ok) {
      setNotifications((current) =>
        current.map((item) => (item.id === notification.id ? { ...item, read_at: result.data.read_at } : item)),
      );
      return;
    }

    setNotifications((current) =>
      current.map((item) => (item.id === notification.id ? { ...item, read_at: notification.read_at } : item)),
    );
    setError(result.error);
  }

  return (
    <section className="notif-page">
      <PageHeader
        eyebrow="Activity"
        title="Notifications"
        subtitle="Alerts, applications, and system events across your account."
      />

      <div className="notif-toolbar">
        <FilterTabs tabs={[...FILTER_TABS]} value={filter} onChange={(value) => setFilter(value as NotificationFilter)} />
        {error ? <p className="notif-error">{error}</p> : null}
      </div>

      {filteredNotifications.length === 0 ? (
        <div className="notif-empty-wrap">
          <EmptyState
            title="No notifications yet"
            description="Alerts and system events will appear here. Configure what you want to hear about in settings."
            ctaLabel="Adjust notification settings"
            ctaHref="/merchant/settings"
          />
        </div>
      ) : (
        <div className="notif-groups">
          {(['TODAY', 'YESTERDAY', 'EARLIER'] as const).map((group) =>
            groupedNotifications[group].length > 0 ? (
              <section key={group} className="notif-group" aria-labelledby={`notifications-${group.toLowerCase()}`}>
                <div className="notif-group-head">
                  <p id={`notifications-${group.toLowerCase()}`} className="notif-group-title">
                    {GROUP_LABELS[group]}
                  </p>
                </div>
                <ul className="notif-list">
                  {groupedNotifications[group].map((notification) => (
                    <li
                      key={notification.id}
                      className={['notif-item', notification.read_at ? 'notif-item--read' : 'notif-item--unread'].join(' ')}
                    >
                      <div className="notif-meta">
                        <span>{notification.kind}</span>
                        <span>{formatTimestamp(notification.created_at)}</span>
                      </div>
                      <div className="notif-main">
                        <h2 className="notif-title">{notification.title}</h2>
                        <p className="notif-body-copy">{notification.body}</p>
                      </div>
                      <div className="notif-actions">
                        {!notification.read_at ? (
                          <button type="button" className="btn-ghost" onClick={() => handleMarkRead(notification)}>
                            Mark read
                          </button>
                        ) : null}
                        {notification.link ? (
                          <Link className="btn-secondary notif-link" href={notification.link}>
                            View
                          </Link>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null,
          )}
        </div>
      )}
    </section>
  );
}
