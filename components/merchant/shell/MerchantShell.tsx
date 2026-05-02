'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import './merchant-shell.css';

interface MerchantShellProps {
  children: ReactNode;
}

interface NavItemConfig {
  label: string;
  href: string;
  icon: ReactNode;
  badge?: number;
}

interface NavSection {
  label: string;
  items: NavItemConfig[];
}

function IconDashboard() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M2.5 2.5H7V7H2.5V2.5ZM9 2.5h4.5v3H9v-3ZM9 7.5h4.5v6H9v-6ZM2.5 9h4.5v4.5H2.5V9Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function IconCampaigns() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2 5.5h12M5 3v5M11 3v5M3.5 12h9" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 8.5v4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconApplicants() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="5.5" cy="5.5" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="11.5" cy="6.5" r="2" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M2 13c.5-1.8 2.1-3 3.9-3h1.2c1.8 0 3.4 1.2 3.9 3M9.5 13c.4-1.1 1.3-1.9 2.5-2.2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function IconAnalytics() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.5 13.5h11" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4 11V8M8 11V4M12 11V6" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconQRCodes() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M2.5 2.5h4v4h-4v-4ZM9.5 2.5h4v4h-4v-4ZM2.5 9.5h4v4h-4v-4Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M9.5 9.5h2v2h-2zM11.5 11.5h2v2h-2zM9.5 13.5h2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function IconRedeem() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.5 5.5h11v5h-11v-5Z" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5.5 5.5V4a1.5 1.5 0 0 1 3 0v1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="m6.5 8 1 1 2-2" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconLocations() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 14c2-2.1 4-4.3 4-7A4 4 0 0 0 4 7c0 2.7 2 4.9 4 7Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="8" cy="7" r="1.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconMessages() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M2.5 3.5h11v7h-6l-3 2v-2h-2v-7Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M5 6.5h6M5 8.5h4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconPayments() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.5 4.5h11v7h-11v-7Z" stroke="currentColor" strokeWidth="1.5" />
      <path d="M2.5 7h11M5 9.5h2" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconBilling() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M4 2.5h8v11l-2-1-2 1-2-1-2 1v-11Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M6 6h4M6 8.5h4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconNotifications() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 2.5a3 3 0 0 0-3 3v2.2L3.5 10h9L11 7.7V5.5a3 3 0 0 0-3-3Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M6.5 11.5a1.5 1.5 0 0 0 3 0" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconSettings() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M8 2.5v1.4M8 12.1v1.4M3.8 3.8l1 1M11.2 11.2l1 1M2.5 8h1.4M12.1 8h1.4M3.8 12.2l1-1M11.2 4.8l1-1"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

const sections: NavSection[] = [
  {
    label: 'CORE',
    items: [
      { label: 'Dashboard', href: '/merchant/dashboard', icon: <IconDashboard /> },
      { label: 'Campaigns', href: '/merchant/campaigns', icon: <IconCampaigns /> },
      { label: 'Applicants', href: '/merchant/applicants', icon: <IconApplicants /> },
      { label: 'Analytics', href: '/merchant/analytics', icon: <IconAnalytics /> },
    ],
  },
  {
    label: 'OPERATIONS',
    items: [
      { label: 'QR Codes', href: '/merchant/qr-codes', icon: <IconQRCodes /> },
      { label: 'Redeem', href: '/merchant/redeem', icon: <IconRedeem /> },
      { label: 'Locations', href: '/merchant/locations', icon: <IconLocations /> },
      { label: 'Messages', href: '/merchant/messages', icon: <IconMessages />, badge: 4 },
    ],
  },
  {
    label: 'BUSINESS',
    items: [
      { label: 'Payments', href: '/merchant/payments', icon: <IconPayments /> },
      { label: 'Billing', href: '/merchant/billing', icon: <IconBilling /> },
    ],
  },
];

const accountItems: NavItemConfig[] = [
  { label: 'Notifications', href: '/merchant/notifications', icon: <IconNotifications />, badge: 1 },
  { label: 'Settings', href: '/merchant/settings', icon: <IconSettings /> },
];

function NavTile({ href, icon, label, badge }: NavItemConfig) {
  const pathname = usePathname() ?? '';
  const isActive = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <span className="merchant-shell-tile-wrap">
      <Link
        href={href}
        aria-current={isActive ? 'page' : undefined}
        aria-label={label}
        className={['merchant-shell-tile', isActive ? 'merchant-shell-tile-active' : '']
          .filter(Boolean)
          .join(' ')}
      >
        <span className="merchant-shell-tile-icon">{icon}</span>
        <span className="merchant-shell-tile-label">{label}</span>
      </Link>
      {typeof badge === 'number' ? (
        <span className="merchant-shell-dot" aria-hidden="true" />
      ) : null}
    </span>
  );
}

export function MerchantShell({ children }: MerchantShellProps) {
  const router = useRouter();
  const [supabase] = useState(() => createClient());
  const [merchantInitial, setMerchantInitial] = useState('M');
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    let isMounted = true;

    void supabase.auth.getUser().then(({ data }) => {
      if (!isMounted) return;
      const email = data.user?.email ?? '';
      if (email) setMerchantInitial(email[0]?.toUpperCase() ?? 'M');
    });

    return () => {
      isMounted = false;
    };
  }, [supabase]);

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    await supabase.auth.signOut();
    router.push('/auth/login');
    router.refresh();
  }

  return (
    <div className="merchant-shell-layout">
      <aside className="merchant-shell-rail" aria-label="Merchant navigation">
        <Link
          href="/merchant/dashboard"
          className="merchant-shell-brand"
          aria-label="Push merchant dashboard"
          title="Push"
        >
          <span className="merchant-shell-monogram">P</span>
        </Link>

        <nav className="merchant-shell-nav" aria-label="Merchant sections">
          {sections.map((section) => (
            <ul key={section.label} className="merchant-shell-nav-group" aria-label={section.label}>
              {section.items.map((item) => (
                <li key={item.href} className="merchant-shell-nav-item">
                  <NavTile {...item} />
                </li>
              ))}
            </ul>
          ))}
        </nav>

        <div className="merchant-shell-bottom">
          <ul className="merchant-shell-nav-group" aria-label="Account">
            {accountItems.map((item) => (
              <li key={item.href} className="merchant-shell-nav-item">
                <NavTile {...item} />
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="merchant-shell-avatar"
            onClick={handleSignOut}
            disabled={isSigningOut}
            aria-label="Sign out"
            title="Sign out"
          >
            {merchantInitial}
          </button>
        </div>
      </aside>

      <main className="merchant-shell-main">{children}</main>
    </div>
  );
}
