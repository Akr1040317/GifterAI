'use client';

import { PreferenceSlider } from '@/components/ui/Slider';
import { PreferenceSliders as PreferenceSlidersType } from '@/lib/types/onboarding';

interface PreferenceSlidersProps {
  sliders: PreferenceSlidersType;
  onUpdate: (sliders: PreferenceSlidersType) => void;
  recipientName?: string;
}

const SLIDER_INFO = [
  {
    key: 'practicalSentimental' as const,
    leftLabel: '🔧 Practical',
    rightLabel: '💕 Sentimental',
    description: 'Does this person prefer useful items or meaningful, emotional gifts?',
  },
  {
    key: 'safeUnique' as const,
    leftLabel: '✅ Safe bet',
    rightLabel: '✨ Unique find',
    description: 'Should we stick to crowd-pleasers or find something unexpected?',
  },
  {
    key: 'budgetPremium' as const,
    leftLabel: '💰 Value-focused',
    rightLabel: '👑 Premium feel',
    description: 'Maximize quantity and value, or go for one special luxury item?',
  },
];

export function PreferenceSliders({
  sliders,
  onUpdate,
  recipientName,
}: PreferenceSlidersProps) {
  const handleSliderChange = (key: keyof PreferenceSlidersType, value: number) => {
    onUpdate({
      ...sliders,
      [key]: value,
    });
  };

  return (
    <div className="space-y-8 p-6 bg-[var(--dark-800)] rounded-2xl border border-[var(--dark-700)]">
      {recipientName && (
        <p className="text-sm text-[var(--dark-400)] text-center">
          Help us understand what kind of gifts {recipientName} would appreciate
        </p>
      )}

      {SLIDER_INFO.map((slider, index) => (
        <div key={slider.key} className="space-y-3">
          <p className="text-sm text-[var(--dark-300)]">{slider.description}</p>
          <PreferenceSlider
            value={sliders[slider.key]}
            onChange={(value) => handleSliderChange(slider.key, value)}
            leftLabel={slider.leftLabel}
            rightLabel={slider.rightLabel}
          />
          {index < SLIDER_INFO.length - 1 && (
            <div className="pt-4 border-b border-[var(--dark-700)]" />
          )}
        </div>
      ))}

      {/* Visual indicator of current preferences */}
      <div className="pt-4 border-t border-[var(--dark-700)]">
        <p className="text-sm font-medium text-[var(--dark-200)] mb-3">Gift style preview</p>
        <div className="flex flex-wrap gap-2">
          {sliders.practicalSentimental < 40 && (
            <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-medium">
              Practical
            </span>
          )}
          {sliders.practicalSentimental > 60 && (
            <span className="px-3 py-1 bg-pink-500/20 text-pink-400 rounded-full text-xs font-medium">
              Sentimental
            </span>
          )}
          {sliders.safeUnique < 40 && (
            <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-medium">
              Crowd-pleaser
            </span>
          )}
          {sliders.safeUnique > 60 && (
            <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-xs font-medium">
              One-of-a-kind
            </span>
          )}
          {sliders.budgetPremium < 40 && (
            <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-xs font-medium">
              Great value
            </span>
          )}
          {sliders.budgetPremium > 60 && (
            <span className="px-3 py-1 bg-amber-500/20 text-amber-400 rounded-full text-xs font-medium">
              Luxury
            </span>
          )}
          {sliders.practicalSentimental >= 40 && sliders.practicalSentimental <= 60 &&
           sliders.safeUnique >= 40 && sliders.safeUnique <= 60 &&
           sliders.budgetPremium >= 40 && sliders.budgetPremium <= 60 && (
            <span className="px-3 py-1 bg-[var(--coral-500)]/20 text-[var(--coral-400)] rounded-full text-xs font-medium">
              Balanced mix
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default PreferenceSliders;
