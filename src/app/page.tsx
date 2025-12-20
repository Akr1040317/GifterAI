'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

// FAQ data
const faqs = [
  {
    question: 'How does GiftCart AI find gift recommendations?',
    answer: 'Our AI analyzes the interests, preferences, and personality traits you share about each recipient. It then searches across major retailers like Amazon, Best Buy, and Walmart to find products that match their profile, your budget, and delivery timeline.',
  },
  {
    question: 'Is it free to use?',
    answer: 'Yes! You can use GiftCart AI completely free. Get personalized recommendations for up to 3 recipients per plan. We earn a small affiliate commission when you purchase through our links - at no extra cost to you.',
  },
  {
    question: 'Do I need to create an account?',
    answer: 'No account is required to get started. You can complete the entire gift-finding process without signing up. Creating a free account lets you save your gift lists and access them from any device.',
  },
  {
    question: 'How accurate are the delivery estimates?',
    answer: 'We pull real-time shipping information from retailers. Delivery estimates are based on standard shipping - actual times may vary based on your location and the retailer\'s inventory.',
  },
  {
    question: 'Can I shop for multiple people at once?',
    answer: 'Absolutely! That\'s what we\'re designed for. Create profiles for each person on your list, and we\'ll generate personalized recommendations for everyone. Perfect for holiday shopping.',
  },
];

// Stats data
const stats = [
  { value: '50K+', label: 'Gifts Found' },
  { value: '10K+', label: 'Happy Users' },
  { value: '5', label: 'Retailers' },
  { value: '< 3 min', label: 'To Get Started' },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-hero">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--coral-500)] to-[var(--coral-600)] flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
              </div>
              <span className="text-xl font-bold text-white heading-display">
                GiftCart<span className="text-[var(--coral-400)]">AI</span>
              </span>
            </div>
            
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-[var(--dark-300)] hover:text-white transition-colors text-sm">
                Features
              </a>
              <a href="#how-it-works" className="text-[var(--dark-300)] hover:text-white transition-colors text-sm">
                How it works
              </a>
              <a href="#faq" className="text-[var(--dark-300)] hover:text-white transition-colors text-sm">
                FAQ
              </a>
              <Link href="/onboarding/1">
                <Button size="sm">Get Started Free</Button>
              </Link>
            </div>

            <div className="md:hidden">
              <Link href="/onboarding/1">
                <Button size="sm">Start</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-40 left-10 w-72 h-72 bg-[var(--coral-500)] rounded-full filter blur-[128px] opacity-20"></div>
        <div className="absolute top-60 right-10 w-96 h-96 bg-[var(--purple-500)] rounded-full filter blur-[128px] opacity-10"></div>
        
        <div className="max-w-5xl mx-auto text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--dark-800)] border border-[var(--dark-700)] text-sm mb-8 animate-slide-up">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--coral-400)] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--coral-500)]"></span>
            </span>
            <span className="text-[var(--dark-200)]">AI-powered gift discovery</span>
            <span className="text-[var(--coral-400)]">→</span>
          </div>
          
          {/* Headline */}
          <h1 className="heading-display text-4xl sm:text-5xl lg:text-6xl text-white mb-6 animate-slide-up stagger-2 leading-tight">
            Find the <span className="text-gradient">perfect gift</span>
            <br />for everyone on your list
          </h1>
          
          {/* Subheadline */}
          <p className="text-lg sm:text-xl text-[var(--dark-300)] mb-10 max-w-2xl mx-auto animate-slide-up stagger-3 leading-relaxed">
            Tell us about your recipients. Our AI searches across top retailers 
            to find personalized gift ideas that match their interests, your budget, 
            and your timeline.
          </p>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up stagger-4">
            <Link href="/onboarding/1">
              <Button size="xl" className="w-full sm:w-auto group">
                Start Finding Gifts
                <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Button>
            </Link>
            <a href="#how-it-works">
              <Button size="xl" variant="outline" className="w-full sm:w-auto border-[var(--dark-600)] text-[var(--dark-200)] hover:bg-[var(--dark-800)] hover:text-white">
                See how it works
              </Button>
            </a>
          </div>
          
          {/* Trust indicators */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-[var(--dark-400)] animate-slide-up stagger-5">
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5 text-[var(--success)]" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              No account required
            </span>
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5 text-[var(--success)]" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              100% free to use
            </span>
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5 text-[var(--success)]" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Results in under 3 minutes
            </span>
          </div>
        </div>

        {/* Hero Visual */}
        <div className="max-w-4xl mx-auto mt-16 relative animate-slide-up stagger-6">
          <div className="aspect-video rounded-2xl bg-gradient-to-br from-[var(--dark-800)] to-[var(--dark-900)] border border-[var(--dark-700)] overflow-hidden relative">
            {/* Mock UI Preview */}
            <div className="absolute inset-0 p-6">
              {/* Mock header */}
              <div className="flex items-center gap-4 mb-6">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-[var(--coral-500)]"></div>
                  <div className="w-3 h-3 rounded-full bg-[var(--gold-400)]"></div>
                  <div className="w-3 h-3 rounded-full bg-[var(--success)]"></div>
                </div>
                <div className="flex-1 h-6 bg-[var(--dark-700)] rounded-full max-w-xs"></div>
              </div>
              
              {/* Mock content */}
              <div className="grid grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-[var(--dark-700)]/50 rounded-xl p-4 border border-[var(--dark-600)]">
                    <div className="aspect-square bg-[var(--dark-600)] rounded-lg mb-3 flex items-center justify-center">
                      <svg className="w-8 h-8 text-[var(--dark-400)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                      </svg>
                    </div>
                    <div className="h-3 bg-[var(--dark-600)] rounded-full w-3/4 mb-2"></div>
                    <div className="h-3 bg-[var(--dark-600)] rounded-full w-1/2"></div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Glow overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--dark-950)] via-transparent to-transparent"></div>
          </div>
          
          {/* Floating badges */}
          <div className="absolute -left-4 top-1/3 bg-[var(--dark-800)] border border-[var(--dark-600)] rounded-xl px-4 py-2 shadow-xl animate-float">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[var(--success)]/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-[var(--success)]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-[var(--dark-400)]">Match Score</p>
                <p className="text-sm font-semibold text-white">94%</p>
              </div>
            </div>
          </div>
          
          <div className="absolute -right-4 top-1/2 bg-[var(--dark-800)] border border-[var(--dark-600)] rounded-xl px-4 py-2 shadow-xl animate-float" style={{ animationDelay: '0.5s' }}>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[var(--coral-500)]/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-[var(--coral-400)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-[var(--dark-400)]">Found</p>
                <p className="text-sm font-semibold text-white">24 gifts</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 border-y border-[var(--dark-800)]">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <p className="text-3xl sm:text-4xl font-bold text-gradient mb-1">{stat.value}</p>
                <p className="text-sm text-[var(--dark-400)]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 relative">
        <div className="absolute inset-0 bg-grid-pattern opacity-50"></div>
        
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <span className="inline-block px-3 py-1 rounded-full bg-[var(--coral-500)]/10 text-[var(--coral-400)] text-sm font-medium mb-4">
              Features
            </span>
            <h2 className="heading-display heading-2 text-white mb-4">
              Why gift-givers love us
            </h2>
            <p className="text-lg text-[var(--dark-300)] max-w-2xl mx-auto">
              We&apos;ve made gift-finding effortless so you can focus on what matters — making someone&apos;s day special.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="card-dark rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02]">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--coral-500)] to-[var(--coral-600)] flex items-center justify-center mb-5">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">AI-Powered Matching</h3>
              <p className="text-[var(--dark-300)] leading-relaxed">
                Our AI understands personality traits, interests, and preferences to find gifts that truly resonate.
              </p>
            </div>
            
            {/* Feature 2 */}
            <div className="card-dark rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02]">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--purple-500)] to-[var(--purple-600)] flex items-center justify-center mb-5">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Multiple Recipients</h3>
              <p className="text-[var(--dark-300)] leading-relaxed">
                Create profiles for everyone on your list. Perfect for holiday shopping or any occasion with multiple gifts.
              </p>
            </div>
            
            {/* Feature 3 */}
            <div className="card-dark rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02]">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--gold-400)] to-[var(--gold-500)] flex items-center justify-center mb-5">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Real Products, Real Prices</h3>
              <p className="text-[var(--dark-300)] leading-relaxed">
                We search Amazon, Best Buy, Walmart, and more for actual products with real-time availability.
              </p>
            </div>
            
            {/* Feature 4 */}
            <div className="card-dark rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02]">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--success)] to-emerald-600 flex items-center justify-center mb-5">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Budget Flexibility</h3>
              <p className="text-[var(--dark-300)] leading-relaxed">
                Set individual budgets for each person. We&apos;ll find the best options within your price range.
              </p>
            </div>
            
            {/* Feature 5 */}
            <div className="card-dark rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02]">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-5">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Delivery Tracking</h3>
              <p className="text-[var(--dark-300)] leading-relaxed">
                Set your deadline and we prioritize gifts that can arrive on time. No more last-minute stress.
              </p>
            </div>
            
            {/* Feature 6 */}
            <div className="card-dark rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02]">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-pink-600 flex items-center justify-center mb-5">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Organized by Fit</h3>
              <p className="text-[var(--dark-300)] leading-relaxed">
                Browse by Safe Bets, Personalized Picks, or Unique Finds. We explain why each gift fits.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8 bg-[var(--dark-900)]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-block px-3 py-1 rounded-full bg-[var(--purple-500)]/10 text-[var(--purple-400)] text-sm font-medium mb-4">
              How it works
            </span>
            <h2 className="heading-display heading-2 text-white mb-4">
              Three simple steps to perfect gifts
            </h2>
            <p className="text-lg text-[var(--dark-300)] max-w-2xl mx-auto">
              Our streamlined process gets you from idea to gift in minutes, not hours.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connection line */}
            <div className="hidden md:block absolute top-12 left-1/6 right-1/6 h-0.5 bg-gradient-to-r from-[var(--coral-500)] via-[var(--purple-500)] to-[var(--gold-400)]"></div>
            
            {/* Step 1 */}
            <div className="text-center relative">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[var(--coral-500)] to-[var(--coral-600)] text-white text-3xl font-bold flex items-center justify-center mx-auto mb-6 shadow-xl relative z-10">
                1
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Tell us about them</h3>
              <p className="text-[var(--dark-300)]">
                Share their interests, relationship, personality, and what to avoid. The more you tell us, the better we match.
              </p>
            </div>
            
            {/* Step 2 */}
            <div className="text-center relative">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[var(--purple-500)] to-[var(--purple-600)] text-white text-3xl font-bold flex items-center justify-center mx-auto mb-6 shadow-xl relative z-10">
                2
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Get AI recommendations</h3>
              <p className="text-[var(--dark-300)]">
                Our AI searches retailers, scores products on fit, quality, and delivery, then organizes them into helpful categories.
              </p>
            </div>
            
            {/* Step 3 */}
            <div className="text-center relative">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[var(--gold-400)] to-[var(--gold-500)] text-white text-3xl font-bold flex items-center justify-center mx-auto mb-6 shadow-xl relative z-10">
                3
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Build your cart</h3>
              <p className="text-[var(--dark-300)]">
                Add your favorites to the cart, then checkout directly with each retailer. Simple, fast, done.
              </p>
            </div>
          </div>
          
          <div className="mt-16 text-center">
            <Link href="/onboarding/1">
              <Button size="lg" className="animate-glow">
                Try It Now — It&apos;s Free
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Social Proof / Testimonial */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-radial"></div>
        
        <div className="max-w-4xl mx-auto relative z-10">
          <div className="text-center">
            <svg className="w-12 h-12 text-[var(--coral-500)] mx-auto mb-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
            </svg>
            <blockquote className="text-2xl sm:text-3xl text-white font-medium mb-8 leading-relaxed">
              &ldquo;I used to spend hours browsing for gifts. With GiftCart AI, I found perfect presents for my entire family in under 20 minutes. The AI really understood what each person would love.&rdquo;
            </blockquote>
            <div className="flex items-center justify-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--coral-400)] to-[var(--purple-500)]"></div>
              <div className="text-left">
                <p className="font-semibold text-white">Sarah M.</p>
                <p className="text-sm text-[var(--dark-400)]">Holiday shopping for 8 people</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 px-4 sm:px-6 lg:px-8 bg-[var(--dark-900)]">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-block px-3 py-1 rounded-full bg-[var(--gold-400)]/10 text-[var(--gold-400)] text-sm font-medium mb-4">
              FAQ
            </span>
            <h2 className="heading-display heading-2 text-white mb-4">
              Frequently asked questions
            </h2>
            <p className="text-lg text-[var(--dark-300)]">
              Everything you need to know about GiftCart AI
            </p>
          </div>
          
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="card-dark rounded-xl overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left"
                >
                  <span className="font-medium text-white pr-8">{faq.question}</span>
                  <svg
                    className={`w-5 h-5 text-[var(--dark-400)] flex-shrink-0 transition-transform ${openFaq === index ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {openFaq === index && (
                  <div className="px-6 pb-5">
                    <p className="text-[var(--dark-300)] leading-relaxed">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--coral-600)] via-[var(--coral-500)] to-[var(--purple-600)]"></div>
        <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
        
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <h2 className="heading-display text-3xl sm:text-4xl text-white mb-6">
            Ready to find perfect gifts?
          </h2>
          <p className="text-xl text-white/90 mb-10 max-w-xl mx-auto">
            Join thousands of happy gift-givers. Start your personalized gift search in seconds.
          </p>
          <Link href="/onboarding/1">
            <Button size="xl" variant="secondary" className="bg-white text-[var(--coral-600)] hover:bg-[var(--dark-100)] shadow-xl">
              Get Started Free →
            </Button>
          </Link>
          <p className="mt-6 text-sm text-white/70">
            No credit card required • Takes less than 3 minutes
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 bg-[var(--dark-950)] border-t border-[var(--dark-800)]">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--coral-500)] to-[var(--coral-600)] flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
              </div>
              <span className="text-lg font-bold text-white">
                GiftCart<span className="text-[var(--coral-400)]">AI</span>
              </span>
            </div>
            
            <div className="flex items-center gap-8 text-sm text-[var(--dark-400)]">
              <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link href="/how-it-works" className="hover:text-white transition-colors">How it works</Link>
              <Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link>
            </div>
            
            <p className="text-sm text-[var(--dark-500)]">
              © 2024 GiftCart AI
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
