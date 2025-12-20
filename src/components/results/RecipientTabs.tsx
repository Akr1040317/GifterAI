'use client';

import { Recipient } from '@/lib/types/onboarding';

interface RecipientTabsProps {
  recipients: Recipient[];
  activeRecipientId: string;
  onSelect: (recipientId: string) => void;
}

export function RecipientTabs({
  recipients,
  activeRecipientId,
  onSelect,
}: RecipientTabsProps) {
  if (recipients.length <= 1) {
    return null;
  }

  return (
    <div className="mb-6 -mx-4 px-4 overflow-x-auto">
      <div className="flex gap-2 min-w-max pb-2">
        {recipients.map((recipient) => {
          const isActive = recipient.id === activeRecipientId;
          
          return (
            <button
              key={recipient.id}
              onClick={() => onSelect(recipient.id)}
              className={`
                px-5 py-3 rounded-xl font-medium transition-all duration-200
                ${
                  isActive
                    ? 'bg-gradient-to-r from-[var(--coral-500)] to-[var(--coral-600)] text-white shadow-lg'
                    : 'bg-[var(--dark-800)] text-[var(--dark-300)] hover:bg-[var(--dark-700)] hover:text-white border border-[var(--dark-700)]'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  isActive ? 'bg-white/20' : 'bg-[var(--dark-700)]'
                }`}>
                  {recipient.name?.charAt(0).toUpperCase() || '?'}
                </div>
                <div className="text-left">
                  <p className="font-semibold">{recipient.name || 'Unnamed'}</p>
                  <p className={`text-xs ${isActive ? 'text-white/70' : 'text-[var(--dark-400)]'}`}>
                    ${(recipient.budgetCents / 100).toFixed(0)} budget
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default RecipientTabs;
