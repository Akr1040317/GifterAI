'use client';

import { Chip, ChipGroup } from '@/components/ui/Chip';
import { SearchInput } from '@/components/ui/Input';
import { AvoidConstraint, AVOID_CONSTRAINT_LABELS } from '@/lib/types/onboarding';

// Predefined interest categories
const INTEREST_CATEGORIES = {
  'Tech & Gaming': ['Gaming', 'Smart Home', 'Gadgets', 'Photography', 'VR/AR', 'Coding'],
  'Sports & Fitness': ['Yoga', 'Running', 'Golf', 'Cycling', 'Gym', 'Hiking', 'Swimming'],
  'Arts & Crafts': ['Painting', 'Drawing', 'Knitting', 'Woodworking', 'Pottery', 'Jewelry Making'],
  'Food & Drink': ['Cooking', 'Baking', 'Coffee', 'Wine', 'BBQ', 'Cocktails', 'Tea'],
  'Entertainment': ['Movies', 'Music', 'Books', 'Podcasts', 'Board Games', 'Puzzles'],
  'Lifestyle': ['Fashion', 'Skincare', 'Home Decor', 'Gardening', 'Travel', 'Pets'],
};

const ALL_INTERESTS = Object.values(INTEREST_CATEGORIES).flat();

const AVOID_OPTIONS: AvoidConstraint[] = [
  'no_fragrance',
  'no_food',
  'no_alcohol',
  'no_electronics',
  'no_clothing',
  'no_jewelry',
  'no_experiences',
];

interface InterestSelectorProps {
  interests: string[];
  avoidConstraints: AvoidConstraint[];
  onAddInterest: (interest: string) => void;
  onRemoveInterest: (interest: string) => void;
  onToggleAvoid: (constraint: AvoidConstraint) => void;
}

export function InterestSelector({
  interests,
  avoidConstraints,
  onAddInterest,
  onRemoveInterest,
  onToggleAvoid,
}: InterestSelectorProps) {
  return (
    <div className="space-y-6">
      {/* Selected interests */}
      {interests.length > 0 && (
        <div className="p-4 bg-[var(--dark-800)] rounded-xl border border-[var(--dark-700)]">
          <label className="block mb-3 text-sm font-medium text-[var(--dark-200)]">
            Selected interests ({interests.length})
          </label>
          <div className="flex flex-wrap gap-2">
            {interests.map((interest) => (
              <Chip
                key={interest}
                selected
                removable
                onRemove={() => onRemoveInterest(interest)}
                variant="interest"
              >
                {interest}
              </Chip>
            ))}
          </div>
        </div>
      )}

      {/* Search/add custom interest */}
      <div>
        <label className="block mb-2 text-sm font-medium text-[var(--dark-200)]">
          Add interests
        </label>
        <SearchInput
          placeholder="Search or type custom interest..."
          suggestions={ALL_INTERESTS.filter((i) => !interests.includes(i))}
          onSelect={onAddInterest}
        />
      </div>

      {/* Interest categories */}
      <div className="space-y-4">
        {Object.entries(INTEREST_CATEGORIES).map(([category, items]) => (
          <div key={category}>
            <label className="block mb-2 text-sm font-medium text-[var(--dark-300)]">
              {category}
            </label>
            <div className="flex flex-wrap gap-2">
              {items.map((item) => (
                <Chip
                  key={item}
                  selected={interests.includes(item)}
                  onClick={() =>
                    interests.includes(item) ? onRemoveInterest(item) : onAddInterest(item)
                  }
                >
                  {item}
                </Chip>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Avoid constraints */}
      <div className="pt-6 border-t border-[var(--dark-700)]">
        <label className="block mb-2 text-sm font-medium text-[var(--dark-200)]">
          Things to avoid
        </label>
        <p className="text-xs text-[var(--dark-400)] mb-3">
          We&apos;ll exclude these from recommendations
        </p>
        <div className="flex flex-wrap gap-2">
          {AVOID_OPTIONS.map((constraint) => (
            <Chip
              key={constraint}
              selected={avoidConstraints.includes(constraint)}
              onClick={() => onToggleAvoid(constraint)}
              variant="avoid"
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                </svg>
              }
            >
              {AVOID_CONSTRAINT_LABELS[constraint]}
            </Chip>
          ))}
        </div>
      </div>
    </div>
  );
}

export default InterestSelector;
