'use client';

import { Recipient } from '@/lib/types/onboarding';

interface RecipientTabsProps {
  recipients: Recipient[];
  activeRecipientId: string;
  onSelect: (recipientId: string) => void;
}

export function RecipientTabs({ recipients, activeRecipientId, onSelect }: RecipientTabsProps) {
  if (recipients.length <= 1) {
    return null;
  }

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {recipients.map((recipient) => {
          const isActive = recipient.id === activeRecipientId;
          
          return (
            <button
              key={recipient.id}
              onClick={() => onSelect(recipient.id)}
              className={`
                flex items-center gap-2 px-4 py-2.5
                rounded-full font-medium
                whitespace-nowrap
                transition-all duration-200
                ${
                  isActive
                    ? 'bg-[var(--coral-500)] text-white shadow-lg shadow-[var(--coral-200)]'
                    : 'bg-white text-[var(--navy-600)] hover:bg-[var(--gray-50)] border border-[var(--gray-200)]'
                }
              `}
            >
              <div className={`
                w-8 h-8 rounded-full flex items-center justify-center text-sm
                ${isActive ? 'bg-white/20' : 'bg-[var(--coral-100)] text-[var(--coral-600)]'}
              `}>
                {recipient.name?.[0]?.toUpperCase() || '?'}
              </div>
              <span>{recipient.name || 'Unnamed'}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default RecipientTabs;

