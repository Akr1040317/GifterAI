'use client';

import { Input } from '@/components/ui/Input';
import { Chip, ChipGroup } from '@/components/ui/Chip';
import { Recipient, Relationship, AgeRange, VibeTag, RELATIONSHIP_LABELS, AGE_RANGE_LABELS, VIBE_TAG_LABELS } from '@/lib/types/onboarding';

interface RecipientBuilderProps {
  recipient: Recipient;
  onUpdate: (updates: Partial<Recipient>) => void;
  recipientNumber: number;
  totalRecipients: number;
}

// Get all relationships from the labels
const RELATIONSHIPS = Object.keys(RELATIONSHIP_LABELS) as Relationship[];
const AGE_RANGES = Object.keys(AGE_RANGE_LABELS) as AgeRange[];
const VIBE_TAGS = Object.keys(VIBE_TAG_LABELS) as VibeTag[];

export function RecipientBuilder({
  recipient,
  onUpdate,
  recipientNumber,
  totalRecipients,
}: RecipientBuilderProps) {
  return (
    <div className="space-y-6 p-6 bg-[var(--dark-800)] rounded-2xl border border-[var(--dark-700)]">
      {totalRecipients > 1 && (
        <div className="flex items-center justify-between pb-4 border-b border-[var(--dark-700)]">
          <span className="text-sm text-[var(--dark-400)]">
            Recipient {recipientNumber} of {totalRecipients}
          </span>
        </div>
      )}

      {/* Name */}
      <Input
        label="Name or nickname"
        placeholder="e.g. Mom, John, Boss"
        value={recipient.name}
        onChange={(e) => onUpdate({ name: e.target.value })}
      />

      {/* Relationship */}
      <ChipGroup label="Relationship">
        {RELATIONSHIPS.map((rel) => (
          <Chip
            key={rel}
            selected={recipient.relationship === rel}
            onClick={() => onUpdate({ relationship: rel })}
          >
            {RELATIONSHIP_LABELS[rel]}
          </Chip>
        ))}
      </ChipGroup>

      {/* Age range (optional) */}
      <ChipGroup label="Age range (optional)">
        {AGE_RANGES.map((age) => (
          <Chip
            key={age}
            selected={recipient.ageRange === age}
            onClick={() =>
              onUpdate({ ageRange: recipient.ageRange === age ? undefined : age })
            }
          >
            {AGE_RANGE_LABELS[age]}
          </Chip>
        ))}
      </ChipGroup>

      {/* Vibe tags (optional) */}
      <div>
        <label className="block mb-2 text-sm font-medium text-[var(--dark-200)]">
          Vibe / personality (optional)
        </label>
        <p className="text-xs text-[var(--dark-400)] mb-3">
          Select tags that describe them
        </p>
        <div className="flex flex-wrap gap-2">
          {VIBE_TAGS.map((vibe) => (
            <Chip
              key={vibe}
              selected={recipient.vibeTags.includes(vibe)}
              onClick={() => {
                const newVibes = recipient.vibeTags.includes(vibe)
                  ? recipient.vibeTags.filter((v) => v !== vibe)
                  : [...recipient.vibeTags, vibe];
                onUpdate({ vibeTags: newVibes });
              }}
            >
              {VIBE_TAG_LABELS[vibe]}
            </Chip>
          ))}
        </div>
      </div>
    </div>
  );
}

export default RecipientBuilder;
