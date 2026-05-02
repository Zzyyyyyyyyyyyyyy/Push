'use client';

import { useState } from 'react';
type CampaignActionStatus = 'active' | 'paused' | 'draft' | 'closed';

interface CampaignActionsProps {
  campaignId: string;
  initialStatus: CampaignActionStatus;
}

function nextPrimaryLabel(status: CampaignActionStatus): string {
  if (status === 'active') return 'Pause Campaign';
  if (status === 'paused') return 'Resume Campaign';
  return 'Close Campaign';
}

function buildReportCsv(campaignId: string, status: CampaignActionStatus): string {
  const exportedAt = new Date().toISOString();
  const lines = [
    'campaign_id,status,exported_at',
    `${campaignId},${status},${exportedAt}`,
  ];
  return lines.join('\n');
}

export function CampaignActions({ campaignId, initialStatus }: CampaignActionsProps) {
  const [status, setStatus] = useState<CampaignActionStatus>(initialStatus);
  const [feedback, setFeedback] = useState<string | null>(null);

  const onPrimaryClick = () => {
    if (status === 'active') {
      setStatus('paused');
      setFeedback('Campaign paused locally — refresh to confirm with server.');
    } else if (status === 'paused') {
      setStatus('active');
      setFeedback('Campaign resumed locally — refresh to confirm with server.');
    } else {
      setStatus('closed');
      setFeedback('Campaign closed locally — refresh to confirm with server.');
    }
  };

  const onEditClick = () => {
    if (typeof window === 'undefined') return;
    window.location.href = `/merchant/campaigns/new?edit=${encodeURIComponent(campaignId)}`;
  };

  const onDownloadReport = () => {
    if (typeof window === 'undefined') return;
    const blob = new Blob([buildReportCsv(campaignId, status)], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `campaign-${campaignId}-report.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setFeedback('Report downloaded.');
  };

  return (
    <div className="cd-actions">
      <button className="btn-primary cd-action-primary" onClick={onPrimaryClick} type="button">
        {nextPrimaryLabel(status)}
      </button>
      <button className="btn-ghost cd-action-ghost" onClick={onEditClick} type="button">
        Edit details
      </button>
      <button className="btn-ghost cd-action-ghost" onClick={onDownloadReport} type="button">
        Download report
      </button>
      {feedback ? (
        <p className="cd-action-feedback" role="status" aria-live="polite">
          {feedback}
        </p>
      ) : null}
    </div>
  );
}
