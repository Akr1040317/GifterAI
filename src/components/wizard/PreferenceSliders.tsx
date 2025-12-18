'use client';

import { Slider } from '@/components/ui/Slider';
import { PreferenceSliders as SliderValues } from '@/lib/types/onboarding';

interface PreferenceSlidersProps {
  sliders: SliderValues;
  onUpdate: (sliders: Partial<SliderValues>) => void;
  recipientName?: string;
}

export function PreferenceSliders({
  sliders,
  onUpdate,
  recipientName = 'them',
}: PreferenceSlidersProps) {
  return (
    <div className="space-y-8">
      <div className="text-center mb-8">
        <p className="text-[var(--navy-600)]">
          Fine-tune what kind of gifts work best for{' '}
          <span className="font-semibold text-[var(--coral-600)]">{recipientName}</span>
        </p>
      </div>

      {/* Practical vs Sentimental */}
      <div className="p-6 bg-[var(--gray-50)] rounded-2xl">
        <div className="flex items-start gap-4 mb-4">
          <div className="p-2 bg-white rounded-lg shadow-sm">
            <svg className="w-6 h-6 text-[var(--navy-600)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
              />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-[var(--navy-800)]">Gift Style</h3>
            <p className="text-sm text-[var(--gray-500)]">
              Useful everyday items vs meaningful keepsakes
            </p>
          </div>
        </div>
        <Slider
          value={sliders.practicalSentimental}
          onChange={(value) => onUpdate({ practicalSentimental: value })}
          leftLabel="Practical"
          rightLabel="Sentimental"
        />
      </div>

      {/* Safe vs Unique */}
      <div className="p-6 bg-[var(--gray-50)] rounded-2xl">
        <div className="flex items-start gap-4 mb-4">
          <div className="p-2 bg-white rounded-lg shadow-sm">
            <svg className="w-6 h-6 text-[var(--navy-600)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
              />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-[var(--navy-800)]">Risk Level</h3>
            <p className="text-sm text-[var(--gray-500)]">
              Crowd-pleasers vs unexpected discoveries
            </p>
          </div>
        </div>
        <Slider
          value={sliders.safeUnique}
          onChange={(value) => onUpdate({ safeUnique: value })}
          leftLabel="Safe bets"
          rightLabel="Unique finds"
        />
      </div>

      {/* Budget-Friendly vs Premium */}
      <div className="p-6 bg-[var(--gray-50)] rounded-2xl">
        <div className="flex items-start gap-4 mb-4">
          <div className="p-2 bg-white rounded-lg shadow-sm">
            <svg className="w-6 h-6 text-[var(--navy-600)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
              />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-[var(--navy-800)]">Feel</h3>
            <p className="text-sm text-[var(--gray-500)]">
              Great value picks vs luxe splurges
            </p>
          </div>
        </div>
        <Slider
          value={sliders.budgetPremium}
          onChange={(value) => onUpdate({ budgetPremium: value })}
          leftLabel="Budget-friendly"
          rightLabel="Premium feel"
        />
      </div>
    </div>
  );
}

export default PreferenceSliders;

