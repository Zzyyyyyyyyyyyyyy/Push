'use client';

import { useMemo, useState } from 'react';
import { EmptyState, PageHeader, StatusBadge } from '@/components/merchant/shared';
import './billing.css';

type InvoiceState = 'active' | 'paused' | 'draft' | 'closed';

interface Plan {
  id: 'starter' | 'growth' | 'pro';
  name: string;
  price: string;
  blurb: string;
  features: string[];
  tone: 'primary' | 'accent' | 'dark' | 'tertiary' | 'champagne' | 'surface';
}

interface Invoice {
  id: string;
  date: string;
  description: string;
  amount: string;
  status: InvoiceState;
}

const plans: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: '$49/mo',
    blurb: 'For single-location pilots',
    features: ['1 location', 'Email support', 'Monthly reports'],
    tone: 'primary',
  },
  {
    id: 'growth',
    name: 'Growth',
    price: '$149/mo',
    blurb: 'For active campaign teams',
    features: ['5 locations', 'QR attribution', 'Priority support'],
    tone: 'accent',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$349/mo',
    blurb: 'For multi-region operators',
    features: ['Unlimited locations', 'Custom SLAs', 'Dedicated manager'],
    tone: 'dark',
  },
  {
    id: 'starter',
    name: 'Insights Pack',
    price: '$39/mo',
    blurb: 'Add-on for ROI visibility',
    features: ['Creator cohort view', 'Weekly digest', 'Invoice exports'],
    tone: 'tertiary',
  },
  {
    id: 'growth',
    name: 'Enterprise Support',
    price: '$99/mo',
    blurb: 'White-glove billing ops',
    features: ['Quarterly audits', 'Priority triage', 'Custom billing contact'],
    tone: 'champagne',
  },
  {
    id: 'pro',
    name: 'Trial Sandbox',
    price: '$0',
    blurb: 'Validate before rollout',
    features: ['Draft invoices', 'Plan simulation', 'One-week access'],
    tone: 'surface',
  },
];

const invoices: Invoice[] = [
  {
    id: 'INV-2401',
    date: 'Apr 01, 2026',
    description: 'Growth Plan - April',
    amount: '$149.00',
    status: 'active',
  },
  {
    id: 'INV-2338',
    date: 'Mar 01, 2026',
    description: 'Growth Plan - March',
    amount: '$149.00',
    status: 'paused',
  },
  {
    id: 'INV-2297',
    date: 'Feb 01, 2026',
    description: 'Growth Plan - February',
    amount: '$149.00',
    status: 'draft',
  },
  {
    id: 'INV-2252',
    date: 'Jan 01, 2026',
    description: 'Growth Plan - January',
    amount: '$149.00',
    status: 'closed',
  },
];

export default function BillingClient() {
  const [showEmpty, setShowEmpty] = useState(false);

  const visibleInvoices = useMemo(() => {
    if (showEmpty) {
      return [];
    }
    return invoices;
  }, [showEmpty]);

  return (
    <section className="bill-page">
      <PageHeader
        eyebrow="BILLING"
        title="Billing & Plan"
        subtitle="Review invoices, manage subscription tier, update billing contacts."
        action={<button className="btn-primary">Upgrade plan</button>}
      />

      <div className="bill-controls">
        <button className="bill-toggle" type="button" onClick={() => setShowEmpty((v) => !v)}>
          {showEmpty ? 'Show invoices' : 'Show empty state'}
        </button>
      </div>

      <section className="bill-plan-grid" aria-label="Plan cards">
        {plans.map((plan, index) => (
          <article key={`${plan.name}-${index}`} className={`bill-plan-card bill-plan-card--${plan.tone}`}>
            <p className="bill-plan-label">{plan.name}</p>
            <h3 className="bill-plan-price">{plan.price}</h3>
            <p className="bill-plan-blurb">{plan.blurb}</p>
            <ul className="bill-plan-features">
              {plan.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="bill-section" aria-label="Invoices">
        <div className="bill-section-head">
          <h2>Invoices</h2>
        </div>

        {visibleInvoices.length === 0 ? (
          <div className="bill-empty-wrap">
            <EmptyState
              title="No invoices yet"
              description="New billing records will appear here once a charge is generated."
            />
          </div>
        ) : (
          <div className="bill-table-wrap">
            <table className="bill-table">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {visibleInvoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td>{invoice.id}</td>
                    <td>{invoice.date}</td>
                    <td>{invoice.description}</td>
                    <td>{invoice.amount}</td>
                    <td>
                      <StatusBadge status={invoice.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}
