'use client';

import { useMemo, useState } from 'react';
import type { Payment } from '@/lib/data/types';
import {
  EmptyState,
  FilterTabs,
  Modal,
} from '@/components/merchant/shared';
import './payments.css';

type PaymentBrand = 'visa' | 'mastercard' | 'amex';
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
  /** Top-stripe color on the stacked-card visual. */
  accent: 'blue' | 'green' | 'ink';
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

// Demo payment methods — visualised as a stacked card stack on the right side
// of the hero. The first method is "front" and shows the full visual; the
// other two only contribute their accent stripe to the stack behind it.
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

// Mock supplemental transactions to give the recent-transactions list
// variety across the four filter buckets (top-up / campaign / refund /
// adjustment). Real `/api/merchant/payments` data is folded in alongside.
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

function CardBrandIcon({ brand }: { brand: PaymentBrand }) {
  if (brand === 'visa') {
    return (
      <span
        className="pay-card-brand pay-card-brand--visa"
        aria-label="Visa"
        title="Visa"
      >
        <svg viewBox="0 0 32 20" fill="none" aria-hidden="true">
          <circle cx="11" cy="10" r="7" fill="var(--brand-red)" />
          <circle cx="20" cy="10" r="7" fill="var(--warning)" />
        </svg>
      </span>
    );
  }
  if (brand === 'mastercard') {
    return (
      <span
        className="pay-card-brand pay-card-brand--mastercard"
        aria-label="Mastercard"
        title="Mastercard"
      >
        <svg viewBox="0 0 32 20" fill="none" aria-hidden="true">
          <circle cx="11" cy="10" r="7" fill="var(--brand-red)" />
          <circle cx="20" cy="10" r="7" fill="var(--warning)" />
        </svg>
      </span>
    );
  }
  return (
    <span
      className="pay-card-brand pay-card-brand--amex"
      aria-label="American Express"
      title="American Express"
    >
      <svg viewBox="0 0 32 20" fill="none" aria-hidden="true">
        <rect x="2" y="4" width="28" height="12" rx="2" fill="var(--accent-blue)" />
      </svg>
    </span>
  );
}

function ChipIcon() {
  return (
    <svg
      className="pay-cardstack-chip"
      viewBox="0 0 32 24"
      fill="none"
      aria-hidden="true"
    >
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
      <path
        d="M8 3v10M3 8h10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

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

export default function PaymentsClient({
  initialPayments,
}: {
  initialPayments: Payment[];
}) {
  const [methods, setMethods] = useState(DEMO_METHODS);
  const [activeMethodId, setActiveMethodId] = useState<string>(
    DEMO_METHODS[0]?.id ?? '',
  );
  const [activeFilter, setActiveFilter] = useState<TransactionFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<number>(TOP_UP_PRESETS[1]);
  const [customAmount, setCustomAmount] = useState('');
  const [chargeStatus, setChargeStatus] = useState<
    'idle' | 'processing' | 'success' | 'error'
  >('idle');

  // Real-API transactions (mapped from /api/merchant/payments) merged with
  // demo data so the recent-transactions list shows variety across all four
  // type buckets even when the backend is empty.
  const transactions = useMemo(
    () => [...mapPayments(initialPayments), ...DEMO_TRANSACTIONS],
    [initialPayments],
  );

  const currentBalance = transactions.reduce(
    (sum, transaction) => sum + transaction.amount,
    0,
  );
  const monthToDateSpend = transactions
    .filter((transaction) => transaction.amount < 0)
    .reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0);
  const pendingAuthorizations = transactions
    .filter((transaction) => transaction.status === 'pending')
    .reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0);

  const topUpAmount = customAmount ? Number(customAmount) || 0 : selectedPreset;
  const processingFee = topUpAmount > 0 ? topUpAmount * 0.029 + 0.3 : 0;
  const totalCharge = topUpAmount + processingFee;

  const filteredTransactions = useMemo(() => {
    let list = transactions;
    if (activeFilter !== 'all') {
      list = list.filter((transaction) => transaction.type === activeFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (transaction) =>
          transaction.counterpartyName.toLowerCase().includes(q) ||
          transaction.description.toLowerCase().includes(q) ||
          transaction.last4.includes(q),
      );
    }
    return list;
  }, [activeFilter, transactions, searchQuery]);

  const tabs = useMemo(
    () => [
      { value: 'all', label: 'All', count: transactions.length },
      {
        value: 'topup',
        label: 'Top up',
        count: transactions.filter((t) => t.type === 'topup').length,
      },
      {
        value: 'campaign-charge',
        label: 'Campaign charge',
        count: transactions.filter((t) => t.type === 'campaign-charge').length,
      },
      {
        value: 'refund',
        label: 'Refund',
        count: transactions.filter((t) => t.type === 'refund').length,
      },
      {
        value: 'adjustment',
        label: 'Adjustment',
        count: transactions.filter((t) => t.type === 'adjustment').length,
      },
    ],
    [transactions],
  );

  const activeMethod = useMemo(
    () => methods.find((m) => m.id === activeMethodId) ?? methods[0] ?? null,
    [methods, activeMethodId],
  );

  function openTopUp() {
    setIsTopUpOpen(true);
    setChargeStatus('idle');
  }

  function closeTopUp() {
    setIsTopUpOpen(false);
  }

  function processCharge() {
    if (topUpAmount <= 0 || !activeMethodId || chargeStatus === 'processing') {
      return;
    }
    setChargeStatus('processing');
    window.setTimeout(() => {
      setChargeStatus('success');
      window.setTimeout(() => {
        setIsTopUpOpen(false);
        setChargeStatus('idle');
      }, 1200);
    }, 700);
  }

  function removeMethod(methodId: string) {
    setMethods((prev) => {
      const remaining = prev.filter((m) => m.id !== methodId);
      if (remaining.length === 0) return prev;
      if (!remaining.some((m) => m.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      if (!remaining.some((m) => m.id === activeMethodId)) {
        setActiveMethodId(remaining[0].id);
      }
      return remaining;
    });
  }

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

  return (
    <div className="pay-page">
      {/* Compact top bar (mirrors applicants/locations/messages pattern). */}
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

      {/* Hero — left: stat-tile stack + Add Payment Method; right: card stack */}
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
            <p className="pay-stat-tile__value">
              {formatMoney(pendingAuthorizations)}
            </p>
          </article>
          <button
            type="button"
            className="pay-add-method"
            onClick={() => alert('Add payment method — backend not wired')}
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
                  <span className="pay-cardstack-eyebrow">Card type</span>
                  <span className="pay-cardstack-bank">{activeMethod.bankName}</span>
                </header>

                <ChipIcon />

                <p className="pay-cardstack-number">
                  {activeMethod.last4.padStart(16, '•').replace(/(.{4})/g, '$1 ').trim()}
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

          {/* Card switcher + actions */}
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
                disabled={methods.length <= 1}
                onClick={() => activeMethod && removeMethod(activeMethod.id)}
              >
                Remove
              </button>
              <button
                type="button"
                className="pay-mini-pill pay-mini-pill--more"
              >
                More info
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Recent transactions — header + filter pills + list */}
      <section className="pay-section" aria-label="Recent transactions">
        <header className="pay-section-head">
          <div className="pay-section-head-text">
            <p className="pay-section-eyebrow">Recent transactions</p>
            <p className="pay-section-meta">
              {filteredTransactions.length} of {transactions.length}
              {activeFilter === 'all' ? '' : ` · ${formatTransactionType(activeFilter as TransactionType)}`}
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
          <ul
            className="pay-tx-list"
            role="list"
            aria-label="Recent transactions"
          >
            {filteredTransactions.map((transaction) => (
              <li key={transaction.id} className="pay-tx-row">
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
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Top-up modal — kept from prior implementation, but visually
          relies on shared <Modal>. Functional only in mock mode. */}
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
    </div>
  );
}
