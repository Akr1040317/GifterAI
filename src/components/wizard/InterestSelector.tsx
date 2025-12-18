'use client';

import { useState } from 'react';
import { Chip, ChipGroup } from '@/components/ui/Chip';
import { SearchInput } from '@/components/ui/Input';
import {
  AvoidConstraint,
  AVOID_CONSTRAINT_LABELS,
  COMMON_INTERESTS,
} from '@/lib/types/onboarding';

interface InterestSelectorProps {
  interests: string[];
  avoidConstraints: AvoidConstraint[];
  onAddInterest: (interest: string) => void;
  onRemoveInterest: (interest: string) => void;
  onToggleAvoid: (constraint: AvoidConstraint) => void;
}

const avoidOptions: { value: AvoidConstraint; label: string }[] = Object.entries(
  AVOID_CONSTRAINT_LABELS
).map(([value, label]) => ({ value: value as AvoidConstraint, label }));

export function InterestSelector({
  interests,
  avoidConstraints,
  onAddInterest,
  onRemoveInterest,
  onToggleAvoid,
}: InterestSelectorProps) {
  const [searchValue, setSearchValue] = useState('');

  // Filter out already selected interests from suggestions
  const availableSuggestions = COMMON_INTERESTS.filter(
    (interest) => !interests.includes(interest)
  );

  const handleAddCustomInterest = () => {
    if (searchValue.trim() && !interests.includes(searchValue.trim())) {
      onAddInterest(searchValue.trim());
      setSearchValue('');
    }
  };

  return (
    <div className="space-y-8">
      {/* Interests Section */}
      <div>
        <label className="block mb-2 text-sm font-medium text-[var(--navy-700)]">
          What are they into?
        </label>
        <p className="text-sm text-[var(--gray-500)] mb-4">
          Select from suggestions or add your own interests
        </p>

        {/* Search/Add Input */}
        <div className="mb-4">
          <div className="flex gap-2">
            <div className="flex-1">
              <SearchInput
                value={searchValue}
                onChange={setSearchValue}
                suggestions={availableSuggestions}
                onSuggestionSelect={onAddInterest}
                placeholder="Search or add interest..."
              />
            </div>
            <button
              type="button"
              onClick={handleAddCustomInterest}
              disabled={!searchValue.trim()}
              className="
                px-4 py-2
                bg-[var(--coral-500)] text-white
                rounded-xl font-medium
                hover:bg-[var(--coral-600)]
                disabled:opacity-50 disabled:cursor-not-allowed
                transition-colors
              "
            >
              Add
            </button>
          </div>
        </div>

        {/* Selected Interests */}
        {interests.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-medium text-[var(--gray-500)] mb-2">
              Selected interests
            </p>
            <div className="flex flex-wrap gap-2">
              {interests.map((interest) => (
                <Chip
                  key={interest}
                  variant="selected"
                  removable
                  onRemove={() => onRemoveInterest(interest)}
                >
                  {interest}
                </Chip>
              ))}
            </div>
          </div>
        )}

        {/* Common Interest Suggestions */}
        <div>
          <p className="text-xs font-medium text-[var(--gray-500)] mb-2">
            Quick add
          </p>
          <div className="flex flex-wrap gap-2">
            {availableSuggestions.slice(0, 12).map((interest) => (
              <Chip
                key={interest}
                variant="outline"
                onClick={() => onAddInterest(interest)}
                leftIcon={
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                }
              >
                {interest}
              </Chip>
            ))}
          </div>
        </div>
      </div>

      {/* Avoid Constraints Section */}
      <div>
        <label className="block mb-2 text-sm font-medium text-[var(--navy-700)]">
          Anything to avoid?
        </label>
        <p className="text-sm text-[var(--gray-500)] mb-4">
          Let us know about allergies, restrictions, or preferences to skip
        </p>

        <ChipGroup
          options={avoidOptions}
          selected={avoidConstraints}
          onChange={(selected) => {
            // Find what changed
            const added = selected.find((s) => !avoidConstraints.includes(s as AvoidConstraint));
            const removed = avoidConstraints.find((c) => !selected.includes(c));
            
            if (added) onToggleAvoid(added as AvoidConstraint);
            if (removed) onToggleAvoid(removed);
          }}
          multiple
          size="sm"
        />
      </div>
    </div>
  );
}

export default InterestSelector;

