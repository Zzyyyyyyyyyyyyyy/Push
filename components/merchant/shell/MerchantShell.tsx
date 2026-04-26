'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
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

interface NavItemProps extends NavItemConfig {}

function IconDashboard() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.5 2.5H7V7H2.5V2.5ZM9 2.5h4.5v3H9v-3ZM9 7.5h4.5v6H9v-6ZM2.5 9h4.5v4.5H2.5V9Z" stroke="currentColor" strokeWidth="1.5" />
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
      <path d="M2 13c.5-1.8 2.1-3 3.9-3h1.2c1.8 0 3.4 1.2 3.9 3M9.5 13c.4-1.1 1.3-1.9 2.5-2.2" stroke="currentColor" strokeWidth="1.5" />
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
      <path d="M2.5 2.5h4v4h-4v-4ZM9.5 2.5h4v4h-4v-4ZM2.5 9.5h4v4h-4v-4Z" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9.5 9.5h2v2h-2zM11.5 11.5h2v2h-2zM9.5 13.5h2" stroke="currentColor" strokeWidth="1.5" />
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
      <path d="M8 14c2-2.1 4-4.3 4-7A4 4 0 0 0 4 7c0 2.7 2 4.9 4 7Z" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="7" r="1.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}


function IconMessages() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.5 3.5h11v7h-6l-3 2v-2h-2v-7Z" stroke="currentColor" strokeWidth="1.5" />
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
      <path d="M4 2.5h8v11l-2-1-2 1-2-1-2 1v-11Z" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6 6h4M6 8.5h4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconNotifications() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 2.5a3 3 0 0 0-3 3v2.2L3.5 10h9L11 7.7V5.5a3 3 0 0 0-3-3Z" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6.5 11.5a1.5 1.5 0 0 0 3 0" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconSettings() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 2.5v1.4M8 12.1v1.4M3.8 3.8l1 1M11.2 11.2l1 1M2.5 8h1.4M12.1 8h1.4M3.8 12.2l1-1M11.2 4.8l1-1" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconSignOut() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M6 3H3v10h3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9.5 5.5 13 8l-3.5 2.5M13 8H6" stroke="currentColor" strokeWidth="1.5" />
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
  {
    label: 'ACCOUNT',
    items: [
      { label: 'Notifications', href: '/merchant/notifications', icon: <IconNotifications />, badge: 1 },
      { label: 'Settings', href: '/merchant/settings', icon: <IconSettings /> },
    ],
  },
];

function NavItem({ href, icon, label, badge }: NavItemProps) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={[`ms-nav-item`, isActive ? 'ms-nav-item--active' : ''].filter(Boolean).join(' ')}
    >
      <span className="ms-nav-item-icon">{icon}</span>
      <span className="ms-nav-item-label">{label}</span>
      {typeof badge === 'number' ? <span className="ms-nav-item-badge">{badge}</span> : null}
    </Link>
  );
}

function RedeemTerminalLink() {
  return (
    <Link href="/redeem-terminal" className="ms-redeem-terminal-link">
      OPEN TERMINAL →
    </Link>
  );
}

export function MerchantShell({ children }: MerchantShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [supabase] = useState(() => createClient());
  const [userEmail, setUserEmail] = useState('');
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    void supabase.auth.getUser().then(({ data }) => {
      if (isMounted) {
        setUserEmail(data.user?.email ?? '');
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_, session) => {
      setUserEmail(session?.user?.email ?? '');
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tagName = target?.tagName;
      const isTyping =
        target?.isContentEditable ||
        tagName === 'INPUT' ||
        tagName === 'TEXTAREA' ||
        tagName === 'SELECT';

      if (event.key === '/' && !isTyping) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  async function handleSignOut() {
    setIsSigningOut(true);
    await supabase.auth.signOut();
    router.push('/auth/login');
    router.refresh();
  }

  return (
    <div className="ms-shell">
      <button
        type="button"
        className="ms-mobile-toggle"
        aria-label="Open merchant navigation"
        aria-expanded={isSidebarOpen}
        onClick={() => setIsSidebarOpen((value) => !value)}
      >
        <span />
        <span />
        <span />
      </button>

      <button
        type="button"
        className={['ms-sidebar-scrim', isSidebarOpen ? 'is-open' : ''].filter(Boolean).join(' ')}
        aria-label="Close merchant navigation"
        onClick={() => setIsSidebarOpen(false)}
      />

      <aside className={['ms-sidebar', 'lg-surface', isSidebarOpen ? 'is-open' : ''].filter(Boolean).join(' ')} aria-label="Merchant navigation">
        <div className="ms-sidebar-logo" aria-label="Push Merchant">
          <span className="ms-sidebar-monogram">P</span>
          <span className="ms-sidebar-wordmark">PUSH</span>
        </div>

        <div className="ms-sidebar-search">
          <span className="ms-sidebar-search-icon" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none">
              <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </span>
          <input ref={searchInputRef} className="ms-sidebar-search-input" type="search" placeholder="Search..." data-shortcut="/" aria-label="Search merchant console" />
        </div>

        <nav className="ms-nav">
          {sections.map((section) => (
            <section className="ms-nav-section" key={section.label}>
              <h2 className="ms-nav-section-label">{section.label}</h2>
              <div className="ms-nav-items">
                {section.items.map((item) => (
                  <div className="ms-nav-item-wrap" key={item.href}>
                    <NavItem {...item} />
                    {item.href === '/merchant/redeem' ? <RedeemTerminalLink /> : null}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </nav>

        <div className="ms-sidebar-footer">
          {userEmail ? <div className="ms-user-email">{userEmail}</div> : null}
          <button type="button" className="ms-signout-btn" disabled={isSigningOut} onClick={handleSignOut}>
            <span className="ms-signout-btn-icon">
              <IconSignOut />
            </span>
            <span>{isSigningOut ? 'Signing out' : 'Sign out'}</span>
          </button>
        </div>
      </aside>

      <main className="ms-main-content">{children}</main>
    </div>
  );
}
