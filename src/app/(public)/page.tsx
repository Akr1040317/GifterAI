'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-hero">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-[var(--gray-100)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--coral-500)] to-[var(--gold-400)] flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
              </div>
              <span className="text-xl font-bold text-[var(--navy-900)] heading-display">
                GiftCart<span className="text-[var(--coral-500)]">AI</span>
              </span>
            </div>
            
            <div className="hidden md:flex items-center gap-6">
              <Link href="/how-it-works" className="text-[var(--navy-600)] hover:text-[var(--coral-500)] transition-colors">
                How it works
              </Link>
              <Link href="/pricing" className="text-[var(--navy-600)] hover:text-[var(--coral-500)] transition-colors">
                Pricing
              </Link>
              <Link href="/onboarding/1">
                <Button size="sm">Get Started</Button>
              </Link>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <Link href="/onboarding/1">
                <Button size="sm">Start</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--coral-100)] text-[var(--coral-700)] rounded-full text-sm font-medium mb-6 animate-slide-up">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--coral-400)] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--coral-500)]"></span>
            </span>
            AI-powered gift recommendations
          </div>
          
          <h1 className="heading-display heading-1 text-[var(--navy-900)] mb-6 animate-slide-up stagger-2">
            Find the <span className="text-gradient">perfect gift</span> for everyone on your list
          </h1>
          
          <p className="text-xl text-[var(--navy-600)] mb-10 max-w-2xl mx-auto animate-slide-up stagger-3">
            Tell us about your recipients. Our AI searches across top retailers to find personalized gift ideas that match their interests, your budget, and your timeline.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up stagger-4">
            <Link href="/onboarding/1">
              <Button size="xl" className="w-full sm:w-auto">
                Start Finding Gifts
                <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Button>
            </Link>
            <Link href="/how-it-works">
              <Button size="xl" variant="outline" className="w-full sm:w-auto">
                See how it works
              </Button>
            </Link>
          </div>
          
          <p className="mt-6 text-sm text-[var(--gray-500)] animate-slide-up stagger-5">
            No account required to get started • Free to try
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="heading-display heading-2 text-[var(--navy-900)] mb-4">
              Gift-giving made effortless
            </h2>
            <p className="text-lg text-[var(--navy-600)] max-w-2xl mx-auto">
              Our AI understands what makes each person unique and finds gifts they&apos;ll actually love
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-8 rounded-2xl bg-gradient-to-br from-[var(--coral-50)] to-white border border-[var(--coral-100)]">
              <div className="w-14 h-14 rounded-xl bg-[var(--coral-500)] text-white flex items-center justify-center mb-6">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[var(--navy-900)] mb-3">
                Multiple recipients
              </h3>
              <p className="text-[var(--navy-600)]">
                Build profiles for everyone on your list. Each person gets personalized recommendations based on their unique interests.
              </p>
            </div>
            
            {/* Feature 2 */}
            <div className="p-8 rounded-2xl bg-gradient-to-br from-[var(--gold-50)] to-white border border-[var(--gold-100)]">
              <div className="w-14 h-14 rounded-xl bg-[var(--gold-500)] text-white flex items-center justify-center mb-6">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[var(--navy-900)] mb-3">
                Real products
              </h3>
              <p className="text-[var(--navy-600)]">
                We search Amazon, Walmart, Best Buy and more to find actual products you can buy, with real prices and availability.
              </p>
            </div>
            
            {/* Feature 3 */}
            <div className="p-8 rounded-2xl bg-gradient-to-br from-[var(--navy-50)] to-white border border-[var(--navy-100)]">
              <div className="w-14 h-14 rounded-xl bg-[var(--navy-700)] text-white flex items-center justify-center mb-6">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[var(--navy-900)] mb-3">
                Organized lanes
              </h3>
              <p className="text-[var(--navy-600)]">
                Browse by Safe, Personalized, or Unique categories. Build your cart and checkout directly with retailers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[var(--gray-50)]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="heading-display heading-2 text-[var(--navy-900)] mb-4">
              3 steps to perfect gifts
            </h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-[var(--coral-500)] text-white text-2xl font-bold flex items-center justify-center mx-auto mb-6">
                1
              </div>
              <h3 className="text-lg font-bold text-[var(--navy-900)] mb-2">Tell us about them</h3>
              <p className="text-[var(--navy-600)]">
                Share their interests, your budget, and when you need the gift by
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-[var(--coral-500)] text-white text-2xl font-bold flex items-center justify-center mx-auto mb-6">
                2
              </div>
              <h3 className="text-lg font-bold text-[var(--navy-900)] mb-2">Get AI recommendations</h3>
              <p className="text-[var(--navy-600)]">
                Our AI searches top retailers and ranks gifts by fit, quality, and delivery
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-[var(--coral-500)] text-white text-2xl font-bold flex items-center justify-center mx-auto mb-6">
                3
              </div>
              <h3 className="text-lg font-bold text-[var(--navy-900)] mb-2">Build your cart</h3>
              <p className="text-[var(--navy-600)]">
                Add favorites to your cart and checkout directly with each retailer
              </p>
            </div>
          </div>
          
          <div className="mt-12 text-center">
            <Link href="/onboarding/1">
              <Button size="lg">
                Try it now — it&apos;s free
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[var(--coral-500)] to-[var(--coral-600)]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="heading-display heading-2 text-white mb-6">
            Stop stressing about gifts
          </h2>
          <p className="text-xl text-white/90 mb-10">
            Join thousands of happy gift-givers who found the perfect presents with GiftCart AI
          </p>
          <Link href="/onboarding/1">
            <Button size="xl" variant="secondary" className="bg-white text-[var(--coral-600)] hover:bg-[var(--gray-100)]">
              Get Started Free
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 bg-[var(--navy-900)]">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--coral-500)] to-[var(--gold-400)] flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
              </div>
              <span className="text-lg font-bold text-white">
                GiftCart<span className="text-[var(--coral-400)]">AI</span>
              </span>
            </div>
            
            <div className="flex items-center gap-6 text-sm text-[var(--gray-400)]">
              <Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link>
              <Link href="/how-it-works" className="hover:text-white transition-colors">How it works</Link>
              <Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link>
            </div>
            
            <p className="text-sm text-[var(--gray-500)]">
              © 2024 GiftCart AI. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

