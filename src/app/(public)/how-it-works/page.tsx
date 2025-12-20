import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <nav className="border-b border-[var(--gray-100)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--coral-500)] to-[var(--gold-400)] flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
              </div>
              <span className="text-lg font-bold text-[var(--navy-900)]">
                GiftCart<span className="text-[var(--coral-500)]">AI</span>
              </span>
            </Link>
            <Link href="/onboarding/1">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-hero">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="heading-display heading-1 text-[var(--navy-900)] mb-6">
            How GiftCart AI Works
          </h1>
          <p className="text-xl text-[var(--navy-600)]">
            Our AI-powered platform makes finding the perfect gifts simple, personalized, and stress-free.
          </p>
        </div>
      </section>

      {/* Steps */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Step 1 */}
          <div className="flex flex-col md:flex-row gap-8 items-center mb-20">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[var(--coral-100)] text-[var(--coral-700)] rounded-full text-sm font-medium mb-4">
                Step 1
              </div>
              <h2 className="text-2xl font-bold text-[var(--navy-900)] mb-4 heading-display">
                Tell us about your recipients
              </h2>
              <p className="text-[var(--navy-600)] mb-4">
                Our quick onboarding wizard collects key information about each person you&apos;re shopping for:
              </p>
              <ul className="space-y-2 text-[var(--navy-600)]">
                <li className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-[var(--coral-500)]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Relationship and age range
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-[var(--coral-500)]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Interests and hobbies
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-[var(--coral-500)]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Budget and delivery timeline
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-[var(--coral-500)]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Gift style preferences
                </li>
              </ul>
            </div>
            <div className="flex-1 bg-[var(--gray-50)] rounded-2xl p-8 text-center">
              <div className="w-32 h-32 mx-auto bg-[var(--coral-100)] rounded-full flex items-center justify-center mb-4">
                <svg className="w-16 h-16 text-[var(--coral-500)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <p className="text-[var(--navy-600)]">Build profiles for everyone on your list</p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col md:flex-row-reverse gap-8 items-center mb-20">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[var(--gold-100)] text-[var(--gold-700)] rounded-full text-sm font-medium mb-4">
                Step 2
              </div>
              <h2 className="text-2xl font-bold text-[var(--navy-900)] mb-4 heading-display">
                AI searches across retailers
              </h2>
              <p className="text-[var(--navy-600)] mb-4">
                Our AI engine searches multiple major retailers to find products that match:
              </p>
              <ul className="space-y-2 text-[var(--navy-600)]">
                <li className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-[var(--gold-500)]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Amazon, Best Buy, Walmart, Target
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-[var(--gold-500)]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Real-time prices and availability
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-[var(--gold-500)]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Delivery time estimates
                </li>
              </ul>
            </div>
            <div className="flex-1 bg-[var(--gray-50)] rounded-2xl p-8 text-center">
              <div className="w-32 h-32 mx-auto bg-[var(--gold-100)] rounded-full flex items-center justify-center mb-4">
                <svg className="w-16 h-16 text-[var(--gold-500)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <p className="text-[var(--navy-600)]">Search across 5+ major retailers</p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col md:flex-row gap-8 items-center">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[var(--navy-100)] text-[var(--navy-700)] rounded-full text-sm font-medium mb-4">
                Step 3
              </div>
              <h2 className="text-2xl font-bold text-[var(--navy-900)] mb-4 heading-display">
                Browse organized recommendations
              </h2>
              <p className="text-[var(--navy-600)] mb-4">
                Products are ranked and organized into helpful categories:
              </p>
              <ul className="space-y-2 text-[var(--navy-600)]">
                <li className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs font-bold">S</span>
                  Safe Bets - Crowd-pleasers with high ratings
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xs font-bold">P</span>
                  Personalized - Matched to specific interests
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-xs font-bold">U</span>
                  Unique Finds - Distinctive surprises
                </li>
              </ul>
            </div>
            <div className="flex-1 bg-[var(--gray-50)] rounded-2xl p-8 text-center">
              <div className="w-32 h-32 mx-auto bg-[var(--navy-100)] rounded-full flex items-center justify-center mb-4">
                <svg className="w-16 h-16 text-[var(--navy-600)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <p className="text-[var(--navy-600)]">Add favorites to your cart and checkout</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[var(--coral-500)] to-[var(--coral-600)]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-6 heading-display">
            Ready to find perfect gifts?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            It only takes a few minutes to get personalized recommendations
          </p>
          <Link href="/onboarding/1">
            <Button size="xl" variant="secondary" className="bg-white text-[var(--coral-600)] hover:bg-[var(--gray-100)]">
              Get Started Free
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}




