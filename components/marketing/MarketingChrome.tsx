"use client";

import Link from "next/link";
import { useState } from "react";

import styles from "./MarketingChrome.module.css";

type MarketingNavProps = {
  activeHref: string;
  activeLabel: string;
  homeHref?: string;
  homeLabel?: string;
  lastHref?: string;
  lastLabel?: string;
};

export function MarketingNav({
  activeHref,
  activeLabel,
  homeHref = "/",
  homeLabel = "Home",
  lastHref = "#marketing-footer",
  lastLabel = "About",
}: MarketingNavProps) {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    {
      className: "btn-pill btn-pill--nav btn-pill--home",
      href: homeHref,
      label: homeLabel,
    },
    {
      className: "btn-pill btn-pill--nav btn-pill--active",
      href: activeHref,
      label: activeLabel,
    },
    {
      className: "btn-pill btn-pill--nav btn-pill--last",
      href: lastHref,
      label: lastLabel,
    },
  ];

  return (
    <header className={styles.nav} id="top">
      <div className={styles.navInner}>
        <Link
          aria-label="Push"
          className={styles.monogram}
          href={homeHref}
          onClick={() => setIsOpen(false)}
        >
          <span>P</span>
        </Link>

        <nav aria-label="Marketing" className={styles.navDesktop}>
          {navItems.map((item) => (
            <Link
              aria-current={item.label === activeLabel ? "page" : undefined}
              className={item.className}
              href={item.href}
              key={item.label}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          aria-controls="marketing-nav-mobile"
          aria-expanded={isOpen}
          className={styles.hamburger}
          onClick={() => setIsOpen((value) => !value)}
          type="button"
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      {isOpen ? (
        <nav
          aria-label="Marketing mobile"
          className={styles.navMobile}
          id="marketing-nav-mobile"
        >
          {navItems.map((item) => (
            <Link
              aria-current={item.label === activeLabel ? "page" : undefined}
              className={`${item.className} ${styles.navMobileLink}`}
              href={item.href}
              key={item.label}
              onClick={() => setIsOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className={styles.footer} id="marketing-footer">
      <div className={styles.footerTiles} aria-hidden="true">
        <div className={`lg-surface--dark ${styles.footerTile}`}>
          <p className={styles.footerTileLabel}>(NEWSLETTER)</p>
          <p className={styles.footerTileTitle}>Scan the signal.</p>
        </div>
        <div className={`lg-surface--dark ${styles.footerTile}`}>
          <p className={styles.footerTileLabel}>(SOCIALS)</p>
          <p className={styles.footerTileTitle}>Creator stories live here.</p>
        </div>
      </div>

      <div className={styles.footerGrid}>
        <div>
          <p className={styles.footerEyebrow}>(LINKS)</p>
          <div className={styles.footerLinks}>
            <Link href="/">Home</Link>
            <Link href="/auth/login">Sign in</Link>
            <Link href="/auth/signup">Sign up</Link>
          </div>
        </div>

        <div>
          <p className={styles.footerEyebrow}>(CONNECT)</p>
          <div className={styles.footerLinks}>
            <a href="#top">Back to top</a>
            <Link href="/auth/signup">Start onboarding</Link>
            <Link href="/merchant/dashboard">Merchant dashboard</Link>
          </div>
        </div>

        <div className={styles.footerMeta}>
          <p>Push merchant attribution system.</p>
          <p>Built for local campaigns, scan flows, and verified rewards.</p>
        </div>
      </div>

      <div className={styles.wordmark}>PUSH</div>
    </footer>
  );
}
