import type { ReactNode } from 'react';
import './status-badge.css';

export interface StatusBadgeProps {
  status: 'active' | 'paused' | 'draft' | 'closed' | 'pending' | 'resolved';
  children?: ReactNode;
}

const statusLabel: Record<StatusBadgeProps['status'], string> = {
  active: 'Active',
  paused: 'Paused',
  draft: 'Draft',
  closed: 'Closed',
  pending: 'Pending',
  resolved: 'Resolved',
};

export function StatusBadge({ status, children }: StatusBadgeProps) {
  return <span className={`ms-status-badge ms-status-badge--${status}`}>{children ?? statusLabel[status]}</span>;
}
