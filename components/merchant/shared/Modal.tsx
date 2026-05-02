'use client';

import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import './modal.css';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getFocusable(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  const nodes = container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
  return Array.from(nodes).filter((el) => el.getAttribute('aria-hidden') !== 'true');
}

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M5 5 15 15M15 5 5 15" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function Modal({ open, onClose, title, children, footer, size = 'md' }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    // Remember what had focus before the modal opened so we can restore it
    // when the modal closes (WCAG 2.4.3 / 2.4.11 focus management).
    previouslyFocusedRef.current = document.activeElement as HTMLElement | null;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key === 'Tab') {
        const focusables = getFocusable(dialogRef.current);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (event.shiftKey) {
          if (active === first || !dialogRef.current?.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else {
          if (active === last || !dialogRef.current?.contains(active)) {
            event.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);

    // Initial focus inside the dialog: prefer the close button, otherwise the
    // first focusable element. Defer one frame so the dialog is mounted.
    const closeBtn = dialogRef.current?.querySelector<HTMLButtonElement>('.ms-modal-close');
    if (closeBtn) {
      closeBtn.focus();
    } else {
      getFocusable(dialogRef.current)[0]?.focus();
    }

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      previouslyFocusedRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="ms-modal-backdrop" role="presentation" onClick={onClose}>
      <div
        ref={dialogRef}
        className={[`ms-modal-dialog`, `ms-modal-dialog--${size}`].join(' ')}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="ms-modal-header">
          <h2 className="ms-modal-title">{title}</h2>
          <button type="button" className="ms-modal-close" aria-label="Close modal" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>
        <div className="ms-modal-body">{children}</div>
        {footer ? <div className="ms-modal-footer">{footer}</div> : null}
      </div>
    </div>
  );
}
