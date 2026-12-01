import React, { useState } from 'react';
import { cn } from '../../../../lib/utils';
import { DEMO_COMPONENTS } from '../demo-registry';
const { SelectionBasket } = DEMO_COMPONENTS;

export const SelectionBasketShowcase: React.FC = () => {
  const [selectedIds, setSelectedIds] = useState<string[]>(['item-1', 'item-3']);
  const items = [
    { id: 'item-1', name: 'invoice_oct_2026.pdf', size: '2.4 MB', type: 'PDF' },
    { id: 'item-2', name: 'design_system_tokens.json', size: '84 KB', type: 'JSON' },
    { id: 'item-3', name: 'customer_churn_analytics.csv', size: '1.8 MB', type: 'CSV' },
    { id: 'item-4', name: 'production_ssl_certificates.pem', size: '12 KB', type: 'KEY' },
  ];

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === items.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((i) => i.id));
    }
  };

  return (
    <div className="mc-popup relative w-full max-w-3xl mx-auto min-h-[440px] pb-40 flex flex-col justify-between select-none">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pb-3 text-base leading-5 text-mc-300">
          <span>Select items to show the bulk-action toolbar</span>
          <button
            type="button"
            onClick={handleSelectAll}
            className="mc-button mc-button-general h-11 px-3 text-base"
          >
            {selectedIds.length === items.length ? 'Deselect All' : 'Select All'}
          </button>
        </div>

        <div className="mc-list space-y-[2px] p-[2px]" role="listbox" aria-multiselectable="true" aria-label="Files">
          {items.map((item) => {
            const isChecked = selectedIds.includes(item.id);
            return (
              <div
                key={item.id}
                role="option"
                tabIndex={0}
                aria-selected={isChecked}
                onClick={() => toggleSelect(item.id)}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    toggleSelect(item.id);
                  }
                }}
                className={cn(
                  'flex min-h-[52px] cursor-pointer items-center justify-between gap-3 px-3 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-mc-50',
                  isChecked ? 'bg-mc-700' : 'hover:bg-mc-700/50'
                )}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className={cn('mc-checkbox shrink-0', isChecked && 'mc-checkbox-checked')} aria-hidden="true" />
                  <span className="truncate text-base text-mc-50">{item.name}</span>
                </div>
                <div className="hidden shrink-0 items-center gap-3 text-base text-mc-400 sm:flex">
                  <span>{item.type}</span>
                  <span>{item.size}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Docked Selection Basket in contained mode */}
      <SelectionBasket
        mode="contained"
        selectedCount={selectedIds.length}
        totalCount={items.length}
        onClearSelection={() => setSelectedIds([])}
        onSelectAll={handleSelectAll}
      />
    </div>
  );
};

export default SelectionBasketShowcase;
