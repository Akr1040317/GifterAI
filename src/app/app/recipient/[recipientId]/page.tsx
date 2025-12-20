'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useOnboardingStore } from '@/lib/store/onboardingStore';
import { Button } from '@/components/ui/Button';
import {
  RELATIONSHIP_LABELS,
  AGE_RANGE_LABELS,
  VIBE_TAG_LABELS,
  AVOID_CONSTRAINT_LABELS,
} from '@/lib/types/onboarding';

export default function RecipientPage() {
  const params = useParams();
  const router = useRouter();
  const recipientId = params.recipientId as string;
  
  const { recipients, recommendations } = useOnboardingStore();
  const recipient = recipients.find((r) => r.id === recipientId);

  if (!recipient) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="text-2xl font-bold text-[var(--navy-900)] mb-4">
          Recipient not found
        </h1>
        <Link href="/app/dashboard">
          <Button>Back to Dashboard</Button>
        </Link>
      </div>
    );
  }

  const recipientRecs = recommendations?.[recipientId];
  const recsCount = recipientRecs?.items.length || 0;

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(cents / 100);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-[var(--navy-600)] hover:text-[var(--coral-500)] transition-colors mb-6"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </button>

      {/* Header */}
      <div className="bg-white rounded-2xl border border-[var(--gray-200)] p-8 mb-8">
        <div className="flex items-start gap-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[var(--coral-400)] to-[var(--coral-600)] flex items-center justify-center flex-shrink-0">
            <span className="text-3xl font-bold text-white">
              {(recipient.name || 'R')[0].toUpperCase()}
            </span>
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-[var(--navy-900)] heading-display mb-2">
              {recipient.name || 'Unnamed Recipient'}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--navy-600)]">
              {recipient.relationship && (
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  {RELATIONSHIP_LABELS[recipient.relationship]}
                </span>
              )}
              {recipient.ageRange && (
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {AGE_RANGE_LABELS[recipient.ageRange]}
                </span>
              )}
            </div>
          </div>
          <Link href="/results">
            <Button>
              View Recommendations ({recsCount})
            </Button>
          </Link>
        </div>
      </div>

      {/* Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Budget & Timeline */}
        <div className="bg-white rounded-2xl border border-[var(--gray-200)] p-6">
          <h2 className="text-lg font-bold text-[var(--navy-900)] mb-4">
            Budget & Timeline
          </h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-[var(--navy-600)]">Budget</span>
              <span className="text-xl font-bold text-[var(--coral-600)]">
                {formatPrice(recipient.budgetCents)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[var(--navy-600)]">Need by</span>
              <span className="font-medium text-[var(--navy-900)]">
                {recipient.needByDate
                  ? new Date(recipient.needByDate).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : 'Flexible'}
              </span>
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div className="bg-white rounded-2xl border border-[var(--gray-200)] p-6">
          <h2 className="text-lg font-bold text-[var(--navy-900)] mb-4">
            Gift Preferences
          </h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-[var(--navy-600)]">Practical</span>
                <span className="text-[var(--navy-600)]">Sentimental</span>
              </div>
              <div className="h-2 bg-[var(--gray-200)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--coral-500)] rounded-full"
                  style={{ width: `${recipient.sliders.practicalSentimental}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-[var(--navy-600)]">Safe</span>
                <span className="text-[var(--navy-600)]">Unique</span>
              </div>
              <div className="h-2 bg-[var(--gray-200)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--coral-500)] rounded-full"
                  style={{ width: `${recipient.sliders.safeUnique}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-[var(--navy-600)]">Budget-friendly</span>
                <span className="text-[var(--navy-600)]">Premium</span>
              </div>
              <div className="h-2 bg-[var(--gray-200)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--coral-500)] rounded-full"
                  style={{ width: `${recipient.sliders.budgetPremium}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Interests */}
        <div className="bg-white rounded-2xl border border-[var(--gray-200)] p-6">
          <h2 className="text-lg font-bold text-[var(--navy-900)] mb-4">
            Interests
          </h2>
          {recipient.interests.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {recipient.interests.map((interest) => (
                <span
                  key={interest}
                  className="px-3 py-1.5 bg-[var(--coral-50)] text-[var(--coral-700)] rounded-full text-sm"
                >
                  {interest}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-[var(--gray-500)]">No interests specified</p>
          )}
        </div>

        {/* Vibe Tags */}
        <div className="bg-white rounded-2xl border border-[var(--gray-200)] p-6">
          <h2 className="text-lg font-bold text-[var(--navy-900)] mb-4">
            Their Vibe
          </h2>
          {recipient.vibeTags.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {recipient.vibeTags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1.5 bg-[var(--gold-50)] text-[var(--gold-700)] rounded-full text-sm"
                >
                  {VIBE_TAG_LABELS[tag]}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-[var(--gray-500)]">No vibe tags specified</p>
          )}
        </div>

        {/* Avoid Constraints */}
        {recipient.avoidConstraints.length > 0 && (
          <div className="bg-white rounded-2xl border border-[var(--gray-200)] p-6 md:col-span-2">
            <h2 className="text-lg font-bold text-[var(--navy-900)] mb-4">
              Things to Avoid
            </h2>
            <div className="flex flex-wrap gap-2">
              {recipient.avoidConstraints.map((constraint) => (
                <span
                  key={constraint}
                  className="px-3 py-1.5 bg-red-50 text-red-700 rounded-full text-sm"
                >
                  {AVOID_CONSTRAINT_LABELS[constraint]}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}




