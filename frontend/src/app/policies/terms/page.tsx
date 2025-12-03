'use client';

import Link from 'next/link';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-4 lg:px-12 border-b border-slate-800">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-amber-500 flex items-center justify-center">
            <span className="text-white font-bold text-xl">N</span>
          </div>
          <span className="text-xl font-bold text-white">Naileddown</span>
        </Link>
        <Link href="/" className="btn-ghost flex items-center gap-2">
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Home
        </Link>
      </nav>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-6 py-16 lg:px-12">
        <h1 className="text-4xl font-bold text-white mb-2">Terms of Service</h1>
        <p className="text-slate-400 mb-12">Last updated: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>

        <div className="prose prose-invert prose-slate max-w-none space-y-8">
          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">1. Introduction</h2>
            <p className="text-slate-300 leading-relaxed">
              Welcome to Naileddown. These Terms of Service (&ldquo;Terms&rdquo;) govern your use of the Naileddown 
              platform and services (the &ldquo;Service&rdquo;), operated by Naileddown Ltd (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;).
            </p>
            <p className="text-slate-300 leading-relaxed mt-4">
              By accessing or using our Service, you agree to be bound by these Terms. If you disagree with 
              any part of the terms, you may not access the Service.
            </p>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">2. Description of Service</h2>
            <p className="text-slate-300 leading-relaxed">
              Naileddown provides a digital platform for creating, managing, and signing construction and 
              trade contracts. Our Service is designed specifically for UK trades, contractors, and property 
              owners to facilitate professional contract management.
            </p>
            <p className="text-slate-300 leading-relaxed mt-4">
              The Service includes:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-2 space-y-2">
              <li>Digital contract creation and templates</li>
              <li>Electronic signature functionality</li>
              <li>Payment milestone tracking</li>
              <li>Defect management tools</li>
              <li>Client and connection management</li>
              <li>Job scheduling and tracking</li>
            </ul>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">3. User Accounts</h2>
            <p className="text-slate-300 leading-relaxed">
              To access certain features of the Service, you must register for an account. You agree to:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
              <li>Provide accurate, current, and complete information during registration</li>
              <li>Maintain and promptly update your account information</li>
              <li>Maintain the security of your password and account</li>
              <li>Accept responsibility for all activities that occur under your account</li>
              <li>Notify us immediately of any unauthorised use of your account</li>
            </ul>
            <p className="text-slate-300 leading-relaxed mt-4">
              You must be at least 18 years old to create an account and use the Service.
            </p>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">4. Contracts and Legal Effect</h2>
            <p className="text-slate-300 leading-relaxed">
              Naileddown facilitates the creation and signing of contracts between parties. While we provide 
              templates and tools designed to comply with UK law (including the laws of England &amp; Wales and 
              Scotland), <span className="text-amber-400 font-medium">you are responsible for ensuring that any contract you create meets 
              your specific legal requirements</span>.
            </p>
            <p className="text-slate-300 leading-relaxed mt-4">
              Electronic signatures created through our platform are intended to be legally binding under 
              the Electronic Communications Act 2000 and the eIDAS Regulation. However, we recommend seeking 
              independent legal advice for complex or high-value contracts.
            </p>
            <p className="text-slate-300 leading-relaxed mt-4">
              <span className="text-amber-400 font-medium">Naileddown is not a law firm and does not provide legal advice.</span> The templates and 
              guidance provided are for informational purposes only.
            </p>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">5. Acceptable Use</h2>
            <p className="text-slate-300 leading-relaxed">
              You agree not to use the Service to:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
              <li>Create fraudulent or misleading contracts</li>
              <li>Violate any applicable laws or regulations</li>
              <li>Infringe on the rights of others</li>
              <li>Upload malicious code or content</li>
              <li>Attempt to gain unauthorised access to any part of the Service</li>
              <li>Use the Service for any purpose other than its intended use</li>
              <li>Impersonate any person or entity</li>
            </ul>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">6. Intellectual Property</h2>
            <p className="text-slate-300 leading-relaxed">
              The Service and its original content (excluding content provided by users), features, and 
              functionality are owned by Naileddown Ltd and are protected by international copyright, 
              trademark, patent, trade secret, and other intellectual property laws.
            </p>
            <p className="text-slate-300 leading-relaxed mt-4">
              You retain ownership of any content you create or upload to the Service, including contracts, 
              documents, and images. By using the Service, you grant us a limited licence to store, process, 
              and display your content solely for the purpose of providing the Service.
            </p>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">7. Privacy and Data Protection</h2>
            <p className="text-slate-300 leading-relaxed">
              Your use of the Service is also governed by our <Link href="/policies/privacy" className="text-brand-400 hover:text-brand-300">Privacy Policy</Link>, 
              which explains how we collect, use, and protect your personal data in accordance with the 
              UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018.
            </p>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">8. Limitation of Liability</h2>
            <p className="text-slate-300 leading-relaxed">
              To the maximum extent permitted by applicable law, Naileddown Ltd shall not be liable for 
              any indirect, incidental, special, consequential, or punitive damages, including without 
              limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
              <li>Your use or inability to use the Service</li>
              <li>Any disputes between parties to a contract created using the Service</li>
              <li>Unauthorised access to or alteration of your transmissions or data</li>
              <li>Any third party content on the Service</li>
              <li>Any errors or omissions in any content</li>
            </ul>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">9. Indemnification</h2>
            <p className="text-slate-300 leading-relaxed">
              You agree to defend, indemnify, and hold harmless Naileddown Ltd and its officers, directors, 
              employees, and agents from and against any claims, liabilities, damages, judgements, awards, 
              losses, costs, or expenses arising out of or relating to your breach of these Terms or your 
              use of the Service.
            </p>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">10. Service Availability</h2>
            <p className="text-slate-300 leading-relaxed">
              We strive to maintain the availability of the Service but do not guarantee uninterrupted access. 
              The Service may be temporarily unavailable due to maintenance, updates, or circumstances beyond 
              our control.
            </p>
            <p className="text-slate-300 leading-relaxed mt-4">
              We reserve the right to modify, suspend, or discontinue the Service at any time with or without 
              notice. We shall not be liable to you or any third party for any modification, suspension, or 
              discontinuance of the Service.
            </p>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">11. Termination</h2>
            <p className="text-slate-300 leading-relaxed">
              We may terminate or suspend your account and access to the Service immediately, without prior 
              notice or liability, for any reason, including without limitation if you breach these Terms.
            </p>
            <p className="text-slate-300 leading-relaxed mt-4">
              Upon termination, your right to use the Service will cease immediately. You may request a copy 
              of your data within 30 days of termination by contacting us.
            </p>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">12. Changes to Terms</h2>
            <p className="text-slate-300 leading-relaxed">
              We reserve the right to modify or replace these Terms at any time. If a revision is material, 
              we will provide at least 30 days&apos; notice prior to any new terms taking effect.
            </p>
            <p className="text-slate-300 leading-relaxed mt-4">
              By continuing to access or use our Service after those revisions become effective, you agree 
              to be bound by the revised terms.
            </p>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">13. Governing Law</h2>
            <p className="text-slate-300 leading-relaxed">
              These Terms shall be governed by and construed in accordance with the laws of England and Wales, 
              without regard to its conflict of law provisions.
            </p>
            <p className="text-slate-300 leading-relaxed mt-4">
              Any disputes arising out of or in connection with these Terms shall be subject to the exclusive 
              jurisdiction of the courts of England and Wales.
            </p>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">14. Contact Us</h2>
            <p className="text-slate-300 leading-relaxed">
              If you have any questions about these Terms, please contact us:
            </p>
            <div className="mt-4 p-4 bg-slate-800/50 rounded-lg">
              <p className="text-slate-300">Email: <a href="mailto:legal@naileddown.co.uk" className="text-brand-400 hover:text-brand-300">legal@naileddown.co.uk</a></p>
              <p className="text-slate-300 mt-2">Or visit our <Link href="/contact" className="text-brand-400 hover:text-brand-300">Contact Page</Link></p>
            </div>
          </section>
        </div>

        {/* Back to top */}
        <div className="mt-12 text-center">
          <Link href="/" className="btn-secondary">
            <ArrowLeftIcon className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-8 lg:px-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-500">© {new Date().getFullYear()} Naileddown. Free for UK trades.</p>
          <div className="flex items-center gap-6 text-sm text-slate-400">
            <Link href="/policies/terms" className="text-brand-400">Terms</Link>
            <Link href="/policies/privacy" className="hover:text-white transition-colors">Privacy</Link>
            <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

