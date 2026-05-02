'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { EmptyState, FilterTabs, KPICard, Modal, PageHeader, StatusBadge } from '@/components/merchant/shared';
import { api, type Invoice, type PaymentMethod } from '@/lib/data/api-client';
import './billing.css';

type InvoiceFilter = 'all' | 'paid' | 'pending' | 'failed';

type BillingClientProps = {
  initialInvoices: Invoice[];
  initialPaymentMethods: PaymentMethod[];
};

const INVOICE_TABS = [
  { value: 'all', label: 'All' },
  { value: 'paid', label: 'Paid' },
  { value: 'pending', label: 'Pending' },
  { value: 'failed', label: 'Failed' },
] as const;

const CARD_BRANDS = ['VISA', 'MASTERCARD', 'AMEX', 'DISCOVER'] as const;

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(cents / 100);
}

function formatDate(value: string | null): string {
  if (!value) {
    return '—';
  }

  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }).toUpperCase();
}

function normalizeInvoiceStatus(status: string): InvoiceFilter {
  const value = status.toLowerCase();

  if (value === 'paid') {
    return 'paid';
  }

  if (value === 'pending') {
    return 'pending';
  }

  if (value === 'failed') {
    return 'failed';
  }

  return 'pending';
}

function toBadgeStatus(status: string): 'active' | 'pending' | 'closed' | 'paused' {
  const value = status.toLowerCase();

  if (value === 'paid') {
    return 'active';
  }

  if (value === 'pending') {
    return 'pending';
  }

  if (value === 'failed') {
    return 'closed';
  }

  return 'paused';
}

export default function BillingClient({ initialInvoices, initialPaymentMethods }: BillingClientProps) {
  const [invoiceFilter, setInvoiceFilter] = useState<InvoiceFilter>('all');
  const [paymentMethods, setPaymentMethods] = useState(initialPaymentMethods);
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [addMethodOpen, setAddMethodOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [topUpError, setTopUpError] = useState('');
  const [topUpSubmitting, setTopUpSubmitting] = useState(false);
  const [brand, setBrand] = useState<(typeof CARD_BRANDS)[number]>('VISA');
  const [lastFour, setLastFour] = useState('');
  const [methodError, setMethodError] = useState('');
  const [methodSubmitting, setMethodSubmitting] = useState(false);

  const filteredInvoices = useMemo(() => {
    if (invoiceFilter === 'all') {
      return initialInvoices;
    }

    return initialInvoices.filter((invoice) => normalizeInvoiceStatus(invoice.status) === invoiceFilter);
  }, [initialInvoices, invoiceFilter]);

  const invoiceCounts = useMemo(
    () => ({
      all: initialInvoices.length,
      paid: initialInvoices.filter((invoice) => normalizeInvoiceStatus(invoice.status) === 'paid').length,
      pending: initialInvoices.filter((invoice) => normalizeInvoiceStatus(invoice.status) === 'pending').length,
      failed: initialInvoices.filter((invoice) => normalizeInvoiceStatus(invoice.status) === 'failed').length,
    }),
    [initialInvoices],
  );

  const tabs = useMemo(
    () =>
      INVOICE_TABS.map((tab) => ({
        ...tab,
        count: invoiceCounts[tab.value],
      })),
    [invoiceCounts],
  );

  const thisMonthTotal = useMemo(() => {
    const now = new Date();

    return initialInvoices.reduce((sum, invoice) => {
      const issuedAt = new Date(invoice.issued_at);

      if (issuedAt.getFullYear() !== now.getFullYear() || issuedAt.getMonth() !== now.getMonth()) {
        return sum;
      }

      return sum + invoice.total_cents;
    }, 0);
  }, [initialInvoices]);

  async function handleTopUpSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTopUpError('');

    const parsedAmount = Number.parseFloat(topUpAmount);
    const amountCents = Math.round(parsedAmount * 100);

    if (!Number.isFinite(parsedAmount) || amountCents <= 0) {
      setTopUpError('Enter a positive amount.');
      return;
    }

    setTopUpSubmitting(true);

    try {
      const result = await api.merchant.billing.topup(amountCents);

      if (!result.ok) {
        throw new Error(result.error);
      }

      setTopUpAmount('');
      setTopUpOpen(false);
    } catch (error) {
      setTopUpError(error instanceof Error ? error.message : 'Top up failed.');
    } finally {
      setTopUpSubmitting(false);
    }
  }

  async function handleAddMethodSubmit(event: FormEvent<HTMLFormElement>) {
    // TODO: Stripe integration — currently only stores metadata
    event.preventDefault();
    setMethodError('');

    if (!/^\d{4}$/.test(lastFour)) {
      setMethodError('Enter exactly four digits.');
      return;
    }

    setMethodSubmitting(true);

    try {
      const result = await api.merchant.billing.addPaymentMethod({
        brand,
        last_four: lastFour,
      });

      if (!result.ok) {
        throw new Error(result.error);
      }

      setPaymentMethods((current) => [result.data, ...current]);
      setLastFour('');
      setBrand('VISA');
      setAddMethodOpen(false);
    } catch (error) {
      setMethodError(error instanceof Error ? error.message : 'Method save failed.');
    } finally {
      setMethodSubmitting(false);
    }
  }

  return (
    <section className="bill-page">
      <PageHeader
        eyebrow="Operations"
        title="Billing"
        subtitle="Wallet, invoices, payment methods"
        action={
          <button type="button" className="btn-primary" onClick={() => setTopUpOpen(true)}>
            Top up
          </button>
        }
      />

      <section className="bill-kpis" aria-label="Billing overview">
        <KPICard label="Wallet balance" value="—" />
        <KPICard label="This month" value={formatCurrency(thisMonthTotal)} />
        <div className="bill-kpi-action">
          <button type="button" className="btn-primary" onClick={() => setTopUpOpen(true)}>
            Top up
          </button>
        </div>
      </section>

      <section className="bill-section" aria-labelledby="billing-invoices-title">
        <div className="bill-section-head">
          <div>
            <p className="bill-eyebrow">Ledger</p>
            <h2 id="billing-invoices-title" className="bill-section-title">
              Invoices
            </h2>
          </div>
          <FilterTabs tabs={tabs} value={invoiceFilter} onChange={(value) => setInvoiceFilter(value as InvoiceFilter)} />
        </div>

        {filteredInvoices.length === 0 ? (
          <div className="bill-empty-wrap">
            <EmptyState
              title="No invoices yet"
              description="Invoices will appear here after billing runs."
              ctaLabel="Top up wallet"
              ctaOnClick={() => setTopUpOpen(true)}
            />
          </div>
        ) : (
          <div className="bill-table-wrap">
            <table className="bill-table">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Issued</th>
                  <th>Due</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td className="bill-emphasis">{invoice.id}</td>
                    <td>{formatDate(invoice.issued_at)}</td>
                    <td>{formatDate(invoice.due_at)}</td>
                    <td>{formatCurrency(invoice.total_cents)}</td>
                    <td>
                      <StatusBadge status={toBadgeStatus(invoice.status)}>{invoice.status}</StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="bill-section" aria-labelledby="billing-methods-title">
        <div className="bill-section-head">
          <div>
            <p className="bill-eyebrow">Checkout</p>
            <h2 id="billing-methods-title" className="bill-section-title">
              Payment methods
            </h2>
          </div>
          <button type="button" className="btn-secondary" onClick={() => setAddMethodOpen(true)}>
            Add method
          </button>
        </div>

        {paymentMethods.length === 0 ? (
          <div className="bill-empty-wrap">
            <EmptyState
              title="No payment methods yet"
              description="Add a card to store billing metadata for future Stripe wiring."
              ctaLabel="Add method"
              ctaOnClick={() => setAddMethodOpen(true)}
            />
          </div>
        ) : (
          <div className="bill-method-list">
            {paymentMethods.map((method) => (
              <article key={method.id} className="bill-method-card">
                <div>
                  <p className="bill-method-brand">{method.brand}</p>
                  <p className="bill-method-meta">Ending in {method.last4}</p>
                </div>
                <div className="bill-method-side">
                  <p className="bill-method-meta">{method.provider}</p>
                  {method.is_default ? <StatusBadge status="active">Default</StatusBadge> : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <Modal
        open={topUpOpen}
        onClose={() => {
          setTopUpOpen(false);
          setTopUpError('');
        }}
        title="Top up wallet"
        size="sm"
      >
        <form className="bill-form" onSubmit={handleTopUpSubmit}>
          <div className="form-field">
            <label htmlFor="topup-amount">Amount in dollars</label>
            <input
              id="topup-amount"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              type="number"
              value={topUpAmount}
              onChange={(event) => setTopUpAmount(event.target.value)}
            />
            {topUpError ? <p className="error-msg">{topUpError}</p> : null}
          </div>
          <div className="bill-modal-actions">
            <button type="button" className="btn-ghost" onClick={() => setTopUpOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={topUpSubmitting}>
              {topUpSubmitting ? 'Processing' : 'Top up'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={addMethodOpen}
        onClose={() => {
          setAddMethodOpen(false);
          setMethodError('');
        }}
        title="Add payment method"
        size="sm"
      >
        <form className="bill-form" onSubmit={handleAddMethodSubmit}>
          <div className="form-field">
            <label htmlFor="payment-brand">Brand</label>
            <select id="payment-brand" value={brand} onChange={(event) => setBrand(event.target.value as (typeof CARD_BRANDS)[number])}>
              {CARD_BRANDS.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="payment-last-four">Last four</label>
            <input
              id="payment-last-four"
              inputMode="numeric"
              pattern="\\d{4}"
              type="text"
              value={lastFour}
              onChange={(event) => setLastFour(event.target.value.replace(/\D/g, '').slice(0, 4))}
            />
            {methodError ? <p className="error-msg">{methodError}</p> : null}
          </div>
          <div className="bill-modal-actions">
            <button type="button" className="btn-ghost" onClick={() => setAddMethodOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={methodSubmitting}>
              {methodSubmitting ? 'Saving' : 'Add method'}
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
