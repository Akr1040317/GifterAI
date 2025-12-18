'use client';

import { Input } from '@/components/ui/Input';
import { ChipGroup } from '@/components/ui/Chip';
import {
  Recipient,
  Relationship,
  AgeRange,
  VibeTag,
  RELATIONSHIP_LABELS,
  AGE_RANGE_LABELS,
  VIBE_TAG_LABELS,
} from '@/lib/types/onboarding';

interface RecipientBuilderProps {
  recipient: Recipient;
  onUpdate: (updates: Partial<Recipient>) => void;
  recipientNumber: number;
  totalRecipients: number;
}

const relationships: { value: Relationship; label: string }[] = Object.entries(
  RELATIONSHIP_LABELS
).map(([value, label]) => ({ value: value as Relationship, label }));

const ageRanges: { value: AgeRange; label: string }[] = Object.entries(
  AGE_RANGE_LABELS
).map(([value, label]) => ({ value: value as AgeRange, label }));

const vibeTags: { value: VibeTag; label: string }[] = Object.entries(
  VIBE_TAG_LABELS
).map(([value, label]) => ({ value: value as VibeTag, label }));

export function RecipientBuilder({
  recipient,
  onUpdate,
  recipientNumber,
  totalRecipients,
}: RecipientBuilderProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-[var(--coral-100)] text-[var(--coral-700)] rounded-full text-sm font-medium mb-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
          Recipient {recipientNumber} of {totalRecipients}
        </div>
      </div>

      {/* Name Input */}
      <Input
        label="What should we call them?"
        placeholder="e.g., Mom, John, Best Friend"
        value={recipient.name}
        onChange={(e) => onUpdate({ name: e.target.value })}
      />

      {/* Relationship */}
      <div>
        <label className="block mb-2 text-sm font-medium text-[var(--navy-700)]">
          Your relationship
        </label>
        <ChipGroup
          options={relationships}
          selected={recipient.relationship ? [recipient.relationship] : []}
          onChange={(selected) =>
            onUpdate({ relationship: selected[0] || '' })
          }
          multiple={false}
        />
      </div>

      {/* Age Range (Optional) */}
      <div>
        <label className="block mb-2 text-sm font-medium text-[var(--navy-700)]">
          Age range{' '}
          <span className="font-normal text-[var(--gray-400)]">(optional)</span>
        </label>
        <ChipGroup
          options={ageRanges}
          selected={recipient.ageRange ? [recipient.ageRange] : []}
          onChange={(selected) =>
            onUpdate({ ageRange: selected[0] || undefined })
          }
          multiple={false}
          size="sm"
        />
      </div>

      {/* Vibe Tags (Optional) */}
      <div>
        <label className="block mb-2 text-sm font-medium text-[var(--navy-700)]">
          Their vibe{' '}
          <span className="font-normal text-[var(--gray-400)]">
            (select all that apply)
          </span>
        </label>
        <ChipGroup
          options={vibeTags}
          selected={recipient.vibeTags}
          onChange={(selected) => onUpdate({ vibeTags: selected as VibeTag[] })}
          multiple
          size="sm"
        />
      </div>
    </div>
  );
}

export default RecipientBuilder;

