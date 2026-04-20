'use client';

import './filter-tabs.css';

export interface FilterTab {
  value: string;
  label: string;
  count?: number;
}

export interface FilterTabsProps {
  tabs: Array<FilterTab>;
  value: string;
  onChange: (v: string) => void;
}

export function FilterTabs({ tabs, value, onChange }: FilterTabsProps) {
  return (
    <div className="ms-filter-tabs" role="tablist" aria-label="Filters">
      {tabs.map((tab, index) => {
        const isActive = tab.value === value;

        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={[
              'ms-filter-tabs-btn',
              isActive ? 'ms-filter-tabs-btn--active' : '',
              index !== tabs.length - 1 ? 'ms-filter-tabs-btn--divider' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={() => onChange(tab.value)}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' ? <span className="ms-filter-tabs-count">{tab.count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
