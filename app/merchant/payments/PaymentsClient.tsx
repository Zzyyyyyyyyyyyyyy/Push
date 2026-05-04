'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import type { Payment } from '@/lib/data/types';
import {
  EmptyState,
  FilterTabs,
  Modal,
} from '@/components/merchant/shared';
import './payments.css';

type PaymentBrand = 'visa' | 'mastercard' | 'amex';
type CardAccent = 'blue' | 'green' | 'ink';
type TransactionType = 'topup' | 'campaign-charge' | 'refund' | 'adjustment';
type TransactionFilter = TransactionType | 'all';
type TransactionStatus = 'pending' | 'accepted' | 'declined';

interface PaymentMethod {
  id: string;
  brand: PaymentBrand;
  brandLabel: string;
  bankName: string;
  last4: string;
  expiry: string;
  cardholderName: string;
  isDefault: boolean;
  accent: CardAccent;
}

interface TransactionItem {
  id: string;
  date: string;
  type: TransactionType;
  description: string;
  counterpartyName: string;
  counterpartyAvatar: string;
  brand: PaymentBrand;
  brandLabel: string;
  last4: string;
  amount: number;
  status: TransactionStatus;
}

const TOP_UP_PRESETS = [500, 1000, 2500, 5000];
const ACCENT_ROTATION: CardAccent[] = ['ink', 'green', 'blue'];

const DEMO_METHODS: PaymentMethod[] = [
  {
    id: 'pm-001',
    brand: 'visa',
    brandLabel: 'Visa',
    bankName: 'Chase',
    last4: '2345',
    expiry: '06/30',
    cardholderName: 'BLANK STREET COFFEE',
    isDefault: true,
    accent: 'ink',
  },
  {
    id: 'pm-002',
    brand: 'mastercard',
    brandLabel: 'Mastercard',
    bankName: 'Amex Business',
    last4: '8821',
    expiry: '11/27',
    cardholderName: 'BLANK STREET COFFEE',
    isDefault: false,
    accent: 'green',
  },
  {
    id: 'pm-003',
    brand: 'amex',
    brandLabel: 'American Express',
    bankName: 'Capital One',
    last4: '4429',
    expiry: '02/29',
    cardholderName: 'BLANK STREET COFFEE',
    isDefault: false,
    accent: 'blue',
  },
];

const DEMO_TRANSACTIONS: TransactionItem[] = [
  {
    id: 'tx-001',
    date: '2026-04-30T14:21:00Z',
    type: 'topup',
    description: 'Wallet top-up',
    counterpartyName: 'Maya Johnson',
    counterpartyAvatar:
      'https://api.dicebear.com/7.x/avataaars/svg?seed=MayaJohnson',
    brand: 'visa',
    brandLabel: 'Visa',
    last4: '2345',
    amount: 500,
    status: 'accepted',
  },
  {
    id: 'tx-002',
    date: '2026-04-29T09:08:00Z',
    type: 'campaign-charge',
    description: 'Brooklyn Morning Ritual payout',
    counterpartyName: 'Noah Patel',
    counterpartyAvatar:
      'https://api.dicebear.com/7.x/avataaars/svg?seed=NoahPatel',
    brand: 'mastercard',
    brandLabel: 'Mastercard',
    last4: '8821',
    amount: -345,
    status: 'accepted',
  },
  {
    id: 'tx-003',
    date: '2026-04-28T18:45:00Z',
    type: 'campaign-charge',
    description: 'Williamsburg Art Week payout',
    counterpartyName: 'Felix Huang',
    counterpartyAvatar:
      'https://api.dicebear.com/7.x/avataaars/svg?seed=FelixHuang',
    brand: 'visa',
    brandLabel: 'Visa',
    last4: '2345',
    amount: -420,
    status: 'pending',
  },
  {
    id: 'tx-004',
    date: '2026-04-27T11:30:00Z',
    type: 'refund',
    description: 'Disputed payout returned',
    counterpartyName: 'Cleo Lin',
    counterpartyAvatar:
      'https://api.dicebear.com/7.x/avataaars/svg?seed=CleoLin',
    brand: 'visa',
    brandLabel: 'Visa',
    last4: '2345',
    amount: 180,
    status: 'accepted',
  },
  {
    id: 'tx-005',
    date: '2026-04-26T08:00:00Z',
    type: 'topup',
    description: 'Wallet top-up',
    counterpartyName: 'Top-up',
    counterpartyAvatar:
      'https://api.dicebear.com/7.x/avataaars/svg?seed=Topup',
    brand: 'amex',
    brandLabel: 'American Express',
    last4: '4429',
    amount: 1000,
    status: 'accepted',
  },
  {
    id: 'tx-006',
    date: '2026-04-25T13:55:00Z',
    type: 'adjustment',
    description: 'Platform fee adjustment',
    counterpartyName: 'Push platform',
    counterpartyAvatar:
      'https://api.dicebear.com/7.x/initials/svg?seed=PUSH',
    brand: 'visa',
    brandLabel: 'Visa',
    last4: '2345',
    amount: -12,
    status: 'accepted',
  },
];

// ── Formatting helpers ──────────────────────────────────────────────────
function formatMoney(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function formatLongDate(value: string): string {
  return new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatTransactionType(value: TransactionType): string {
  if (value === 'topup') return 'Top up';
  if (value === 'campaign-charge') return 'Campaign charge';
  if (value === 'refund') return 'Refund';
  return 'Adjustment';
}

function mapPaymentStatus(status: Payment['status']): TransactionStatus {
  if (status === 'pending' || status === 'processing') return 'pending';
  if (status === 'paid') return 'accepted';
  return 'declined';
}

function mapPayments(payments: Payment[]): TransactionItem[] {
  return payments.map((payment) => ({
    id: payment.id,
    date: payment.paid_at ?? payment.created_at,
    type: 'campaign-charge',
    description: `Creator payout${payment.campaign_id ? ` — ${payment.campaign_id}` : ''}`,
    counterpartyName: 'Creator',
    counterpartyAvatar:
      'https://api.dicebear.com/7.x/avataaars/svg?seed=' + payment.id,
    brand: 'visa',
    brandLabel: 'Visa',
    last4: '2345',
    amount: -Math.abs(payment.amount / 100),
    status: mapPaymentStatus(payment.status),
  }));
}

// ── Card brand detection (Add card form) ────────────────────────────────
function detectBrand(cardNumber: string): {
  brand: PaymentBrand;
  brandLabel: string;
} {
  const digits = cardNumber.replace(/\D/g, '');
  if (!digits) return { brand: 'visa', brandLabel: 'Visa' };
  if (digits.startsWith('4')) return { brand: 'visa', brandLabel: 'Visa' };
  if (digits.startsWith('3')) {
    return { brand: 'amex', brandLabel: 'American Express' };
  }
  if (digits.startsWith('5') || digits.startsWith('2')) {
    return { brand: 'mastercard', brandLabel: 'Mastercard' };
  }
  return { brand: 'visa', brandLabel: 'Card' };
}

function formatCardNumber(raw: string): string {
  return raw
    .replace(/\D/g, '')
    .slice(0, 19)
    .replace(/(.{4})/g, '$1 ')
    .trim();
}

function isValidExpiry(value: string): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  const expDate = new Date(year, month - 1, 1);
  expDate.setMonth(expDate.getMonth() + 1);
  return expDate > now;
}

// ── Icons ───────────────────────────────────────────────────────────────
function CardBrandIcon({ brand }: { brand: PaymentBrand }) {
  if (brand === 'amex') {
    return (
      <span className="pay-card-brand" aria-label="American Express" title="American Express">
        <svg viewBox="0 0 32 20" fill="none" aria-hidden="true">
          <rect x="2" y="4" width="28" height="12" rx="2" fill="var(--accent-blue)" />
        </svg>
      </span>
    );
  }
  return (
    <span
      className="pay-card-brand"
      aria-label={brand === 'visa' ? 'Visa' : 'Mastercard'}
      title={brand === 'visa' ? 'Visa' : 'Mastercard'}
    >
      <svg viewBox="0 0 32 20" fill="none" aria-hidden="true">
        <circle cx="11" cy="10" r="7" fill="var(--brand-red)" />
        <circle cx="20" cy="10" r="7" fill="var(--warning)" />
      </svg>
    </span>
  );
}

function ChipIcon() {
  return (
    <svg className="pay-cardstack-chip" viewBox="0 0 32 24" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="30" height="22" rx="4" fill="var(--mist)" />
      <path
        d="M6 6h20M6 12h20M6 18h20M11 1v22M21 1v22"
        stroke="var(--ink-4)"
        strokeWidth="0.75"
      />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// ── Status pill helpers ─────────────────────────────────────────────────
function statusPillClass(status: TransactionStatus): string {
  if (status === 'accepted') return 'pay-tx-pill pay-tx-pill--accepted';
  if (status === 'pending') return 'pay-tx-pill pay-tx-pill--pending';
  return 'pay-tx-pill pay-tx-pill--declined';
}

function statusPillLabel(status: TransactionStatus): string {
  if (status === 'accepted') return 'Accepted';
  if (status === 'pending') return 'Pending';
  return 'Declined';
}

function nextAccent(methods: PaymentMethod[]): CardAccent {
  // Pick whichever accent the smallest number of existing methods use, so the
  // stacked-card visual stays visually distinct.
  const counts = ACCENT_ROTATION.map(
    (accent) => methods.filter((m) => m.accent === accent).length,
  );
  const min = Math.min(...counts);
  return ACCENT_ROTATION[counts.indexOf(min)];
}

// ────────────────────────────────────────────────────────────────────────
// Main component
// ────────────────────────────────────────────────────────────────────────

export default function PaymentsClient({
  initialPayments,
}: {
  initialPayments: Payment[];
}) {
  const [methods, setMethods] = useState(DEMO_METHODS);
  const [activeMethodId, setActiveMethodId] = useState<string>(
    DEMO_METHODS[0]?.id ?? '',
  );
  const [transactions, setTransactions] = useState<TransactionItem[]>(() => [
    ...mapPayments(initialPayments),
    ...DEMO_TRANSACTIONS,
  ]);
  const [activeFilter, setActiveFilter] = useState<TransactionFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal state
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [isAddCardOpen, setIsAddCardOpen] = useState(false);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [methodDetailId, setMethodDetailId] = useState<string | null>(null);
  const [txDetailId, setTxDetailId] = useState<string | null>(null);

  // Top-up state
  const [selectedPreset, setSelectedPreset] = useState<number>(TOP_UP_PRESETS[1]);
  const [customAmount, setCustomAmount] = useState('');
  const [chargeStatus, setChargeStatus] = useState<
    'idle' | 'processing' | 'success' | 'error'
  >('idle');

  // Add-card form state
  const [addCardNumber, setAddCardNumber] = useState('');
  const [addCardholder, setAddCardholder] = useState('');
  const [addCardExpiry, setAddCardExpiry] = useState('');
  const [addCardCvc, setAddCardCvc] = useState('');
  const [addCardBank, setAddCardBank] = useState('');
  const [addCardSetDefault, setAddCardSetDefault] = useState(false);
  const [addCardError, setAddCardError] = useState<string | null>(null);
  const [addCardSubmitting, setAddCardSubmitting] = useState(false);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  function showToast(message: string) {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMessage(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2500);
  }

  // ── Derived ───────────────────────────────────────────────────────────
  const currentBalance = transactions.reduce((sum, t) => sum + t.amount, 0);
  const monthToDateSpend = transactions
    .filter((t) => t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const pendingAuthorizations = transactions
    .filter((t) => t.status === 'pending')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const topUpAmount = customAmount ? Number(customAmount) || 0 : selectedPreset;
  const processingFee = topUpAmount > 0 ? topUpAmount * 0.029 + 0.3 : 0;
  const totalCharge = topUpAmount + processingFee;

  const filteredTransactions = useMemo(() => {
    let list = transactions;
    if (activeFilter !== 'all') {
      list = list.filter((t) => t.type === activeFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (t) =>
          t.counterpartyName.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.last4.includes(q),
      );
    }
    return list;
  }, [activeFilter, transactions, searchQuery]);

  const tabs = useMemo(
    () => [
      { value: 'all', label: 'All', count: transactions.length },
      { value: 'topup', label: 'Top up', count: transactions.filter((t) => t.type === 'topup').length },
      { value: 'campaign-charge', label: 'Campaign charge', count: transactions.filter((t) => t.type === 'campaign-charge').length },
      { value: 'refund', label: 'Refund', count: transactions.filter((t) => t.type === 'refund').length },
      { value: 'adjustment', label: 'Adjustment', count: transactions.filter((t) => t.type === 'adjustment').length },
    ],
    [transactions],
  );

  const activeMethod = useMemo(
    () => methods.find((m) => m.id === activeMethodId) ?? methods[0] ?? null,
    [methods, activeMethodId],
  );

  const detailMethod = useMemo(
    () => (methodDetailId ? methods.find((m) => m.id === methodDetailId) ?? null : null),
    [methodDetailId, methods],
  );

  const detailTransaction = useMemo(
    () => (txDetailId ? transactions.find((t) => t.id === txDetailId) ?? null : null),
    [txDetailId, transactions],
  );

  const removingMethod = useMemo(
    () =>
      confirmRemoveId
        ? methods.find((m) => m.id === confirmRemoveId) ?? null
        : null,
    [confirmRemoveId, methods],
  );

  // ── Top-up handlers ──────────────────────────────────────────────────
  function openTopUp() {
    setIsTopUpOpen(true);
    setChargeStatus('idle');
  }

  function closeTopUp() {
    setIsTopUpOpen(false);
  }

  function processCharge() {
    if (!activeMethod || topUpAmount <= 0 || chargeStatus === 'processing') return;
    setChargeStatus('processing');
    window.setTimeout(() => {
      setChargeStatus('success');
      // Add the top-up to the transaction list so the wallet balance updates.
      setTransactions((prev) => [
        {
          id: `tx-${Date.now()}`,
          date: new Date().toISOString(),
          type: 'topup',
          description: 'Wallet top-up',
          counterpartyName: 'Top-up',
          counterpartyAvatar:
            'https://api.dicebear.com/7.x/avataaars/svg?seed=Topup' + Date.now(),
          brand: activeMethod.brand,
          brandLabel: activeMethod.brandLabel,
          last4: activeMethod.last4,
          amount: topUpAmount,
          status: 'accepted',
        },
        ...prev,
      ]);
      window.setTimeout(() => {
        setIsTopUpOpen(false);
        setChargeStatus('idle');
        setCustomAmount('');
        showToast(`Top-up of ${formatMoney(topUpAmount)} added to wallet`);
      }, 800);
    }, 700);
  }

  // ── Add-card handlers ────────────────────────────────────────────────
  function openAddCard() {
    setAddCardNumber('');
    setAddCardholder('');
    setAddCardExpiry('');
    setAddCardCvc('');
    setAddCardBank('');
    setAddCardSetDefault(methods.length === 0);
    setAddCardError(null);
    setAddCardSubmitting(false);
    setIsAddCardOpen(true);
  }

  function closeAddCard() {
    if (addCardSubmitting) return;
    setIsAddCardOpen(false);
  }

  function submitAddCard(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAddCardError(null);

    const digits = addCardNumber.replace(/\D/g, '');
    if (digits.length < 13) {
      setAddCardError('Enter a valid card number (13 digits or more).');
      return;
    }
    if (!addCardholder.trim()) {
      setAddCardError('Cardholder name is required.');
      return;
    }
    if (!isValidExpiry(addCardExpiry)) {
      setAddCardError('Expiry must be MM/YY and in the future.');
      return;
    }
    if (!/^\d{3,4}$/.test(addCardCvc)) {
      setAddCardError('CVC must be 3 or 4 digits.');
      return;
    }

    setAddCardSubmitting(true);
    const { brand, brandLabel } = detectBrand(digits);

    // Mock-mode "process": delay briefly so the button gets a Processing state.
    window.setTimeout(() => {
      const newMethod: PaymentMethod = {
        id: `pm-${Date.now()}`,
        brand,
        brandLabel,
        bankName: addCardBank.trim() || 'Card on file',
        last4: digits.slice(-4),
        expiry: addCardExpiry.trim(),
        cardholderName: addCardholder.trim().toUpperCase(),
        isDefault: addCardSetDefault || methods.length === 0,
        accent: nextAccent(methods),
      };

      setMethods((prev) => {
        const updated = newMethod.isDefault
          ? prev.map((m) => ({ ...m, isDefault: false }))
          : prev;
        return [...updated, newMethod];
      });
      setActiveMethodId(newMethod.id);
      setAddCardSubmitting(false);
      setIsAddCardOpen(false);
      showToast(`Added ${brandLabel} ending ${newMethod.last4}`);
    }, 600);
  }

  // ── Method actions (set default, remove, etc.) ───────────────────────
  function setDefaultMethod(methodId: string) {
    setMethods((prev) =>
      prev.map((m) => ({ ...m, isDefault: m.id === methodId })),
    );
    showToast('Default payment method updated');
  }

  function requestRemove(methodId: string) {
    if (methods.length <= 1) {
      showToast('Add another method before removing the last one.');
      return;
    }
    setConfirmRemoveId(methodId);
  }

  function confirmRemove() {
    if (!confirmRemoveId) return;
    setMethods((prev) => {
      const target = prev.find((m) => m.id === confirmRemoveId);
      const remaining = prev.filter((m) => m.id !== confirmRemoveId);
      if (target?.isDefault && remaining.length > 0) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      if (!remaining.some((m) => m.id === activeMethodId)) {
        setActiveMethodId(remaining[0]?.id ?? '');
      }
      return remaining;
    });
    showToast('Payment method removed');
    setConfirmRemoveId(null);
    setMethodDetailId(null);
  }

  // ── Transaction actions ──────────────────────────────────────────────
  function refundTransaction(transaction: TransactionItem) {
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        date: new Date().toISOString(),
        type: 'refund',
        description: `Refund of "${transaction.description}"`,
        counterpartyName: transaction.counterpartyName,
        counterpartyAvatar: transaction.counterpartyAvatar,
        brand: transaction.brand,
        brandLabel: transaction.brandLabel,
        last4: transaction.last4,
        amount: Math.abs(transaction.amount),
        status: 'accepted',
      },
      ...prev,
    ]);
    setTxDetailId(null);
    showToast(`Refund of ${formatMoney(Math.abs(transaction.amount))} issued`);
  }

  // ── Render ───────────────────────────────────────────────────────────
  const chargeLabel =
    chargeStatus === 'processing'
      ? 'Processing…'
      : chargeStatus === 'success'
        ? 'Charged ✓'
        : `Charge ${formatMoney(totalCharge)}`;

  const topUpFooter = (
    <div className="pay-modal-footer-actions">
      <button type="button" className="btn-ghost" onClick={closeTopUp}>
        Cancel
      </button>
      <button
        type="button"
        className="btn-primary"
        disabled={
          topUpAmount <= 0 ||
          !activeMethodId ||
          chargeStatus === 'processing' ||
          chargeStatus === 'success'
        }
        onClick={processCharge}
      >
        {chargeLabel}
      </button>
    </div>
  );

  const addCardFooter = (
    <div className="pay-modal-footer-actions">
      <button
        type="button"
        className="btn-ghost"
        onClick={closeAddCard}
        disabled={addCardSubmitting}
      >
        Cancel
      </button>
      <button
        type="submit"
        form="pay-add-card-form"
        className="btn-primary"
        disabled={addCardSubmitting}
      >
        {addCardSubmitting ? 'Saving…' : 'Add card'}
      </button>
    </div>
  );

  const removeFooter = (
    <div className="pay-modal-footer-actions">
      <button
        type="button"
        className="btn-ghost"
        onClick={() => setConfirmRemoveId(null)}
      >
        Cancel
      </button>
      <button type="button" className="btn-primary" onClick={confirmRemove}>
        Remove
      </button>
    </div>
  );

  // Per-method month-to-date spend, used in the More-info detail modal.
  const detailMethodSpend = detailMethod
    ? transactions
        .filter((t) => t.last4 === detailMethod.last4 && t.amount < 0)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0)
    : 0;
  const detailMethodPending = detailMethod
    ? transactions
        .filter((t) => t.last4 === detailMethod.last4 && t.status === 'pending')
        .reduce((sum, t) => sum + Math.abs(t.amount), 0)
    : 0;
  const detailMethodLastUsed = detailMethod
    ? transactions
        .filter((t) => t.last4 === detailMethod.last4)
        .map((t) => t.date)
        .sort()
        .pop() ?? null
    : null;

  const methodDetailFooter = detailMethod ? (
    <div className="pay-modal-footer-actions">
      <button
        type="button"
        className="btn-ghost"
        onClick={() => requestRemove(detailMethod.id)}
        disabled={methods.length <= 1}
      >
        Remove card
      </button>
      {!detailMethod.isDefault ? (
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setDefaultMethod(detailMethod.id);
            setMethodDetailId(null);
          }}
        >
          Set as default
        </button>
      ) : (
        <button
          type="button"
          className="btn-primary"
          onClick={() => setMethodDetailId(null)}
        >
          Done
        </button>
      )}
    </div>
  ) : null;

  const txDetailFooter = detailTransaction ? (
    <div className="pay-modal-footer-actions">
      <button
        type="button"
        className="btn-ghost"
        onClick={() => setTxDetailId(null)}
      >
        Close
      </button>
      {detailTransaction.type === 'campaign-charge' &&
      detailTransaction.status === 'accepted' &&
      detailTransaction.amount < 0 ? (
        <button
          type="button"
          className="btn-primary"
          onClick={() => refundTransaction(detailTransaction)}
        >
          Refund {formatMoney(Math.abs(detailTransaction.amount))}
        </button>
      ) : null}
    </div>
  ) : null;

  return (
    <div className="pay-page">
      <header className="pay-top-bar">
        <div className="pay-top-bar-title">
          <p className="pay-top-bar-eyebrow">Wallet</p>
          <h1 className="pay-top-bar-h1">Payments &amp; Wallet</h1>
          <span className="pay-top-bar-count">
            {formatMoney(currentBalance)} balance · {transactions.length} transactions
          </span>
        </div>

        <div className="pay-top-bar-controls">
          <button
            type="button"
            className="btn-primary pay-topup-btn"
            onClick={openTopUp}
          >
            <PlusIcon />
            <span>Top up balance</span>
          </button>
        </div>
      </header>

      <section className="pay-hero" aria-label="Wallet summary">
        <div className="pay-stat-stack">
          <article className="pay-stat-tile pay-stat-tile--balance">
            <p className="pay-stat-tile__label">Current balance</p>
            <p className="pay-stat-tile__value">{formatMoney(currentBalance)}</p>
          </article>
          <article className="pay-stat-tile pay-stat-tile--neutral">
            <p className="pay-stat-tile__label">MTD spend</p>
            <p className="pay-stat-tile__value">{formatMoney(monthToDateSpend)}</p>
          </article>
          <article className="pay-stat-tile pay-stat-tile--neutral">
            <p className="pay-stat-tile__label">Pending authorizations</p>
            <p className="pay-stat-tile__value">{formatMoney(pendingAuthorizations)}</p>
          </article>
          <button
            type="button"
            className="pay-add-method"
            onClick={openAddCard}
            aria-label="Add a new payment method"
          >
            <PlusIcon />
            <span>Add payment method</span>
          </button>
        </div>

        <div className="pay-cardstack-wrap">
          <div className="pay-cardstack" aria-label="Payment methods">
            {methods.slice(0, 3).map((method, index) => (
              <span
                key={`stack-${method.id}`}
                className={`pay-cardstack-back pay-cardstack-back--${method.accent}`}
                style={{
                  transform: `translate(${index * 6}px, ${-(2 - index) * 12 - 8}px)`,
                  zIndex: index,
                }}
                aria-hidden="true"
              />
            ))}
            {activeMethod ? (
              <article className="pay-cardstack-front" aria-live="polite">
                <header className="pay-cardstack-front-head">
                  <span className="pay-cardstack-eyebrow">{activeMethod.brandLabel}</span>
                  <span className="pay-cardstack-bank">{activeMethod.bankName}</span>
                </header>

                <ChipIcon />

                <p className="pay-cardstack-number">
                  •••• •••• •••• {activeMethod.last4}
                </p>

                <footer className="pay-cardstack-foot">
                  <div className="pay-cardstack-name">
                    <span className="pay-cardstack-eyebrow">Cardholder</span>
                    <span>{activeMethod.cardholderName}</span>
                  </div>
                  <div className="pay-cardstack-expiry">
                    <span className="pay-cardstack-eyebrow">Valid thru</span>
                    <span>{activeMethod.expiry}</span>
                  </div>
                </footer>
              </article>
            ) : null}
          </div>

          <div className="pay-cardstack-controls">
            <div className="pay-cardstack-switcher" role="tablist">
              {methods.map((method) => (
                <button
                  key={method.id}
                  type="button"
                  role="tab"
                  aria-selected={method.id === activeMethodId}
                  className={
                    method.id === activeMethodId
                      ? 'pay-cardstack-dot pay-cardstack-dot--active'
                      : 'pay-cardstack-dot'
                  }
                  onClick={() => setActiveMethodId(method.id)}
                  aria-label={`Show ${method.brandLabel} ending ${method.last4}`}
                />
              ))}
            </div>

            <div className="pay-cardstack-actions">
              <button
                type="button"
                className="pay-mini-pill pay-mini-pill--remove"
                disabled={!activeMethod || methods.length <= 1}
                onClick={() => activeMethod && requestRemove(activeMethod.id)}
              >
                Remove
              </button>
              <button
                type="button"
                className="pay-mini-pill pay-mini-pill--more"
                disabled={!activeMethod}
                onClick={() => activeMethod && setMethodDetailId(activeMethod.id)}
              >
                More info
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="pay-section" aria-label="Recent transactions">
        <header className="pay-section-head">
          <div className="pay-section-head-text">
            <p className="pay-section-eyebrow">Recent transactions</p>
            <p className="pay-section-meta">
              {filteredTransactions.length} of {transactions.length}
              {activeFilter === 'all'
                ? ''
                : ` · ${formatTransactionType(activeFilter as TransactionType)}`}
            </p>
          </div>
          <label className="pay-search">
            <span className="pay-search-icon" aria-hidden="true">
              <svg viewBox="0 0 16 16" fill="none">
                <circle cx="7" cy="7" r="5" />
                <path d="m11 11 3 3" />
              </svg>
            </span>
            <input
              type="search"
              className="pay-search-input"
              placeholder="Search by name or amount"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </label>
        </header>

        <div className="pay-filter-row">
          <FilterTabs
            tabs={tabs}
            value={activeFilter}
            onChange={(value) => setActiveFilter(value as TransactionFilter)}
          />
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="pay-empty-wrap">
            <EmptyState
              title="No transactions match"
              description={
                searchQuery
                  ? 'Try clearing the search or switching filters.'
                  : 'Top up your wallet or run a campaign to see transactions here.'
              }
              ctaLabel="Top up wallet"
              ctaOnClick={openTopUp}
            />
          </div>
        ) : (
          <ul className="pay-tx-list" role="list" aria-label="Recent transactions">
            {filteredTransactions.map((transaction) => (
              <li key={transaction.id} className="pay-tx-row-wrap">
                <button
                  type="button"
                  className="pay-tx-row"
                  onClick={() => setTxDetailId(transaction.id)}
                  aria-label={`Open details for ${transaction.counterpartyName} — ${formatTransactionType(
                    transaction.type,
                  )} ${formatMoney(Math.abs(transaction.amount))}`}
                >
                  <span className="pay-tx-avatar" aria-hidden="true">
                    <img
                      src={transaction.counterpartyAvatar}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </span>

                  <div className="pay-tx-identity">
                    <span className="pay-tx-name">{transaction.counterpartyName}</span>
                    <span className="pay-tx-desc">
                      {formatTransactionType(transaction.type)} · {formatDate(transaction.date)}
                    </span>
                  </div>

                  <span className="pay-tx-card">
                    <CardBrandIcon brand={transaction.brand} />
                    <span className="pay-tx-last4">•••• {transaction.last4}</span>
                  </span>

                  <span
                    className={
                      transaction.amount >= 0
                        ? 'pay-tx-amount pay-tx-amount--positive'
                        : 'pay-tx-amount'
                    }
                  >
                    {transaction.amount >= 0 ? '+' : '−'}
                    {formatMoney(Math.abs(transaction.amount))}
                  </span>

                  <span className={statusPillClass(transaction.status)}>
                    {statusPillLabel(transaction.status)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Toast (status feedback for actions) */}
      {toastMessage ? (
        <div className="pay-toast" role="status" aria-live="polite">
          {toastMessage}
        </div>
      ) : null}

      {/* ── Top-up modal ─────────────────────────────────────────────── */}
      <Modal
        open={isTopUpOpen}
        onClose={closeTopUp}
        title="Top up balance"
        size="md"
        footer={topUpFooter}
      >
        <div className="pay-topup-content">
          <div>
            <p className="pay-form-label">Preset amount</p>
            <div className="pay-preset-grid">
              {TOP_UP_PRESETS.map((preset) => {
                const isActive = !customAmount && preset === selectedPreset;
                return (
                  <button
                    key={preset}
                    type="button"
                    className="btn-pill"
                    aria-pressed={isActive}
                    onClick={() => {
                      setSelectedPreset(preset);
                      setCustomAmount('');
                    }}
                  >
                    {formatMoney(preset)}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="pay-custom-amount" className="pay-form-label">
              Custom amount
            </label>
            <input
              id="pay-custom-amount"
              type="number"
              min={0}
              step={1}
              className="pay-input"
              value={customAmount}
              onChange={(event) => setCustomAmount(event.target.value)}
              placeholder="Enter amount"
            />
          </div>

          <div>
            <label htmlFor="pay-method-select" className="pay-form-label">
              Charge method
            </label>
            <select
              id="pay-method-select"
              className="pay-input"
              value={activeMethodId}
              onChange={(event) => setActiveMethodId(event.target.value)}
            >
              {methods.map((method) => (
                <option key={method.id} value={method.id}>
                  {method.brandLabel} •••• {method.last4}
                  {method.isDefault ? ' (Default)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="pay-fee-box">
            <p className="pay-fee-row">
              <span>Top-up</span>
              <strong>{formatMoney(topUpAmount)}</strong>
            </p>
            <p className="pay-fee-row">
              <span>Processing fee</span>
              <strong>{formatMoney(processingFee)}</strong>
            </p>
            <p className="pay-fee-total">
              <span>Total charge</span>
              <strong>{formatMoney(totalCharge)}</strong>
            </p>
          </div>
        </div>
      </Modal>

      {/* ── Add card modal ───────────────────────────────────────────── */}
      <Modal
        open={isAddCardOpen}
        onClose={closeAddCard}
        title="Add payment method"
        size="md"
        footer={addCardFooter}
      >
        <form
          id="pay-add-card-form"
          className="pay-addcard-content"
          onSubmit={submitAddCard}
        >
          <div>
            <label htmlFor="pay-add-card-number" className="pay-form-label">
              Card number
            </label>
            <input
              id="pay-add-card-number"
              type="text"
              inputMode="numeric"
              autoComplete="cc-number"
              className="pay-input"
              placeholder="1234 5678 9012 3456"
              value={addCardNumber}
              onChange={(event) => setAddCardNumber(formatCardNumber(event.target.value))}
              required
            />
          </div>

          <div>
            <label htmlFor="pay-add-cardholder" className="pay-form-label">
              Cardholder name
            </label>
            <input
              id="pay-add-cardholder"
              type="text"
              autoComplete="cc-name"
              className="pay-input"
              placeholder="As printed on the card"
              value={addCardholder}
              onChange={(event) => setAddCardholder(event.target.value)}
              required
            />
          </div>

          <div className="pay-addcard-row">
            <div>
              <label htmlFor="pay-add-expiry" className="pay-form-label">
                Expiry (MM/YY)
              </label>
              <input
                id="pay-add-expiry"
                type="text"
                inputMode="numeric"
                autoComplete="cc-exp"
                className="pay-input"
                placeholder="MM/YY"
                value={addCardExpiry}
                onChange={(event) => {
                  // Auto-insert slash after MM
                  const v = event.target.value.replace(/[^\d/]/g, '');
                  if (v.length === 2 && !addCardExpiry.endsWith('/')) {
                    setAddCardExpiry(v + '/');
                  } else {
                    setAddCardExpiry(v.slice(0, 5));
                  }
                }}
                maxLength={5}
                required
              />
            </div>
            <div>
              <label htmlFor="pay-add-cvc" className="pay-form-label">
                CVC
              </label>
              <input
                id="pay-add-cvc"
                type="text"
                inputMode="numeric"
                autoComplete="cc-csc"
                className="pay-input"
                placeholder="123"
                value={addCardCvc}
                onChange={(event) =>
                  setAddCardCvc(event.target.value.replace(/\D/g, '').slice(0, 4))
                }
                maxLength={4}
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="pay-add-bank" className="pay-form-label">
              Bank / issuer (optional)
            </label>
            <input
              id="pay-add-bank"
              type="text"
              className="pay-input"
              placeholder="e.g. Chase, Amex Business"
              value={addCardBank}
              onChange={(event) => setAddCardBank(event.target.value)}
            />
          </div>

          <label className="pay-checkbox-row">
            <input
              type="checkbox"
              checked={addCardSetDefault}
              onChange={(event) => setAddCardSetDefault(event.target.checked)}
            />
            <span>Set as default payment method</span>
          </label>

          {addCardError ? (
            <p className="pay-form-error" role="alert">
              {addCardError}
            </p>
          ) : null}
        </form>
      </Modal>

      {/* ── Confirm-remove modal ─────────────────────────────────────── */}
      <Modal
        open={confirmRemoveId !== null}
        onClose={() => setConfirmRemoveId(null)}
        title="Remove payment method?"
        size="sm"
        footer={removeFooter}
      >
        <div className="pay-confirm-content">
          {removingMethod ? (
            <>
              <p className="pay-confirm-headline">
                {removingMethod.brandLabel} •••• {removingMethod.last4}
              </p>
              <p className="pay-confirm-body">
                You'll need to add another method before charging campaigns or
                receiving payouts. This action cannot be undone.
              </p>
            </>
          ) : null}
        </div>
      </Modal>

      {/* ── Method detail modal ──────────────────────────────────────── */}
      <Modal
        open={detailMethod !== null}
        onClose={() => setMethodDetailId(null)}
        title={detailMethod ? `${detailMethod.brandLabel} •••• ${detailMethod.last4}` : ''}
        size="md"
        footer={methodDetailFooter}
      >
        {detailMethod ? (
          <div className="pay-method-detail-content">
            <div className="pay-method-detail-meta">
              <div>
                <p className="pay-form-label">Bank</p>
                <p className="pay-method-detail-value">{detailMethod.bankName}</p>
              </div>
              <div>
                <p className="pay-form-label">Cardholder</p>
                <p className="pay-method-detail-value">{detailMethod.cardholderName}</p>
              </div>
              <div>
                <p className="pay-form-label">Valid thru</p>
                <p className="pay-method-detail-value">{detailMethod.expiry}</p>
              </div>
              <div>
                <p className="pay-form-label">Status</p>
                <p className="pay-method-detail-value">
                  {detailMethod.isDefault ? 'Default' : 'Backup'}
                </p>
              </div>
            </div>

            <div className="pay-method-detail-stats">
              <div className="pay-method-detail-stat">
                <p className="pay-form-label">MTD spend on this card</p>
                <p className="pay-method-detail-stat-num">
                  {formatMoney(detailMethodSpend)}
                </p>
              </div>
              <div className="pay-method-detail-stat">
                <p className="pay-form-label">Pending</p>
                <p className="pay-method-detail-stat-num">
                  {formatMoney(detailMethodPending)}
                </p>
              </div>
              <div className="pay-method-detail-stat">
                <p className="pay-form-label">Last used</p>
                <p className="pay-method-detail-stat-num">
                  {detailMethodLastUsed ? formatLongDate(detailMethodLastUsed) : '—'}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* ── Transaction detail modal ─────────────────────────────────── */}
      <Modal
        open={detailTransaction !== null}
        onClose={() => setTxDetailId(null)}
        title={
          detailTransaction
            ? `${formatTransactionType(detailTransaction.type)} · ${formatMoney(
                Math.abs(detailTransaction.amount),
              )}`
            : ''
        }
        size="md"
        footer={txDetailFooter}
      >
        {detailTransaction ? (
          <div className="pay-tx-detail-content">
            <div className="pay-tx-detail-head">
              <span className="pay-tx-detail-avatar" aria-hidden="true">
                <img
                  src={detailTransaction.counterpartyAvatar}
                  alt=""
                  loading="eager"
                  decoding="async"
                />
              </span>
              <div className="pay-tx-detail-identity">
                <p className="pay-tx-detail-name">{detailTransaction.counterpartyName}</p>
                <p className="pay-tx-detail-desc">{detailTransaction.description}</p>
                <span className={statusPillClass(detailTransaction.status)}>
                  {statusPillLabel(detailTransaction.status)}
                </span>
              </div>
              <p
                className={
                  detailTransaction.amount >= 0
                    ? 'pay-tx-detail-amount pay-tx-detail-amount--positive'
                    : 'pay-tx-detail-amount'
                }
              >
                {detailTransaction.amount >= 0 ? '+' : '−'}
                {formatMoney(Math.abs(detailTransaction.amount))}
              </p>
            </div>

            <div className="pay-tx-detail-grid">
              <div>
                <p className="pay-form-label">Type</p>
                <p className="pay-tx-detail-value">
                  {formatTransactionType(detailTransaction.type)}
                </p>
              </div>
              <div>
                <p className="pay-form-label">Date</p>
                <p className="pay-tx-detail-value">
                  {formatLongDate(detailTransaction.date)}
                </p>
              </div>
              <div>
                <p className="pay-form-label">Card</p>
                <p className="pay-tx-detail-value">
                  {detailTransaction.brandLabel} •••• {detailTransaction.last4}
                </p>
              </div>
              <div>
                <p className="pay-form-label">Receipt</p>
                <p className="pay-tx-detail-value pay-tx-detail-receipt">
                  {detailTransaction.id.toUpperCase()}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
