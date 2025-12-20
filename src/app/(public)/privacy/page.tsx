import Link from 'next/link';

export default function PrivacyPage() {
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
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-4xl font-bold text-[var(--navy-900)] mb-8 heading-display">
          Privacy Policy
        </h1>
        
        <div className="prose prose-lg text-[var(--navy-600)]">
          <p className="text-sm text-[var(--gray-500)] mb-8">
            Last updated: December 2024
          </p>

          <h2 className="text-xl font-semibold text-[var(--navy-900)] mt-8 mb-4">
            Introduction
          </h2>
          <p>
            GiftCart AI (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) respects your privacy and is committed to protecting your personal data. This privacy policy explains how we collect, use, and safeguard your information when you use our gift recommendation service.
          </p>

          <h2 className="text-xl font-semibold text-[var(--navy-900)] mt-8 mb-4">
            Information We Collect
          </h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>Account Information:</strong> When you create an account, we collect your email address and display name.
            </li>
            <li>
              <strong>Recipient Profiles:</strong> Information you provide about gift recipients, including names, relationships, interests, and preferences.
            </li>
            <li>
              <strong>Usage Data:</strong> We collect information about how you interact with our service, including pages viewed, features used, and recommendations clicked.
            </li>
            <li>
              <strong>Device Information:</strong> Browser type, operating system, and device identifiers for analytics and security purposes.
            </li>
          </ul>

          <h2 className="text-xl font-semibold text-[var(--navy-900)] mt-8 mb-4">
            How We Use Your Information
          </h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>To provide personalized gift recommendations</li>
            <li>To save and sync your gift lists across devices</li>
            <li>To improve our AI recommendation algorithms</li>
            <li>To send service-related communications</li>
            <li>To detect and prevent fraud or abuse</li>
          </ul>

          <h2 className="text-xl font-semibold text-[var(--navy-900)] mt-8 mb-4">
            Data Sharing
          </h2>
          <p>
            We do not sell your personal information. We may share data with:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>Retail Partners:</strong> When you click through to purchase, retailers may receive referral information.
            </li>
            <li>
              <strong>Service Providers:</strong> We use trusted third parties for hosting, analytics, and email delivery.
            </li>
            <li>
              <strong>Legal Requirements:</strong> We may disclose information if required by law.
            </li>
          </ul>

          <h2 className="text-xl font-semibold text-[var(--navy-900)] mt-8 mb-4">
            Data Security
          </h2>
          <p>
            We implement industry-standard security measures including encryption in transit and at rest, secure authentication, and regular security audits.
          </p>

          <h2 className="text-xl font-semibold text-[var(--navy-900)] mt-8 mb-4">
            Your Rights
          </h2>
          <p>
            You have the right to:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Access your personal data</li>
            <li>Correct inaccurate data</li>
            <li>Delete your account and data</li>
            <li>Export your data</li>
            <li>Opt out of marketing communications</li>
          </ul>

          <h2 className="text-xl font-semibold text-[var(--navy-900)] mt-8 mb-4">
            Cookies
          </h2>
          <p>
            We use essential cookies to provide our service and optional analytics cookies to improve user experience. You can manage cookie preferences in your browser settings.
          </p>

          <h2 className="text-xl font-semibold text-[var(--navy-900)] mt-8 mb-4">
            Children&apos;s Privacy
          </h2>
          <p>
            Our service is not intended for children under 13. We do not knowingly collect personal information from children.
          </p>

          <h2 className="text-xl font-semibold text-[var(--navy-900)] mt-8 mb-4">
            Changes to This Policy
          </h2>
          <p>
            We may update this privacy policy from time to time. We will notify you of significant changes via email or through our service.
          </p>

          <h2 className="text-xl font-semibold text-[var(--navy-900)] mt-8 mb-4">
            Contact Us
          </h2>
          <p>
            If you have questions about this privacy policy or your data, please contact us at privacy@giftcartai.com.
          </p>
        </div>
      </main>
    </div>
  );
}




