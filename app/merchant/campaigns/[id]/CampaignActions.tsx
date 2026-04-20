'use client';

import { useState } from 'react';
import type { CampaignStatus } from '../mock';

interface CampaignActionsProps {
  initialStatus: CampaignStatus;
}

function nextPrimaryLabel(status: CampaignStatus): string {
  if (status === 'active') return 'Pause Campaign';
  if (status === 'paused') return 'Resume Campaign';
  return 'Close Campaign';
}

export function CampaignActions({ initialStatus }: CampaignActionsProps) {
  const [status, setStatus] = useState<CampaignStatus>(initialStatus);

  const onPrimaryClick = () => {
    if (status === 'active') setStatus('paused');
    else if (status === 'paused') setStatus('active');
    else setStatus('closed');
  };

  return (
    <div className="cd-actions">
      <button className="btn-primary cd-action-primary" onClick={onPrimaryClick} type="button">
        {nextPrimaryLabel(status)}
      </button>
      <button className="btn-ghost cd-action-ghost" type="button">
        Edit details
      </button>
      <button className="btn-ghost cd-action-ghost" type="button">
        Download report
      </button>
    </div>
  );
}
