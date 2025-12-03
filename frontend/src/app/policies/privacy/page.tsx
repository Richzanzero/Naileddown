'use client';

import Link from 'next/link';
import { ArrowLeftIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';

export default function PrivacyPage() {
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
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
            <ShieldCheckIcon className="w-6 h-6 text-emerald-400" />
          </div>
          <h1 className="text-4xl font-bold text-white">Privacy Policy</h1>
        </div>
        <p className="text-slate-400 mb-12 ml-16">Last updated: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>

        <div className="prose prose-invert prose-slate max-w-none space-y-8">
          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">1. Introduction</h2>
            <p className="text-slate-300 leading-relaxed">
              Naileddown Ltd (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) is committed to protecting your privacy and personal data. 
              This Privacy Policy explains how we collect, use, disclose, and safeguard your information when 
              you use our platform and services.
            </p>
            <p className="text-slate-300 leading-relaxed mt-4">
              We comply with the UK General Data Protection Regulation (UK GDPR), the Data Protection Act 2018, 
              and other applicable data protection laws.
            </p>
            <div className="mt-4 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
              <p className="text-emerald-400 font-medium">
                Your data is stored securely within UK/EU data centres and is never sold to third parties.
              </p>
            </div>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">2. Data Controller</h2>
            <p className="text-slate-300 leading-relaxed">
              For the purposes of UK GDPR, the data controller is:
            </p>
            <div className="mt-4 p-4 bg-slate-800/50 rounded-lg">
              <p className="text-slate-300 font-medium">Naileddown Ltd</p>
              <p className="text-slate-400">United Kingdom</p>
              <p className="text-slate-400 mt-2">Email: <a href="mailto:privacy@naileddown.co.uk" className="text-brand-400">privacy@naileddown.co.uk</a></p>
            </div>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">3. Information We Collect</h2>
            
            <h3 className="text-lg font-medium text-white mt-6 mb-3">3.1 Information You Provide</h3>
            <ul className="list-disc list-inside text-slate-300 space-y-2">
              <li><span className="font-medium">Account Information:</span> Name, email address, phone number, business name, and role (trade or homeowner)</li>
              <li><span className="font-medium">Profile Information:</span> Business details, trade skills, insurance information, and profile photos</li>
              <li><span className="font-medium">Contract Data:</span> Contract details, work descriptions, payment terms, addresses, and related documentation</li>
              <li><span className="font-medium">Communication Data:</span> Messages, defect reports, and correspondence through the platform</li>
              <li><span className="font-medium">Financial Information:</span> Payment milestones and transaction records (we do not store full payment card details)</li>
            </ul>

            <h3 className="text-lg font-medium text-white mt-6 mb-3">3.2 Information Collected Automatically</h3>
            <ul className="list-disc list-inside text-slate-300 space-y-2">
              <li><span className="font-medium">Device Information:</span> IP address, browser type, operating system, and device identifiers</li>
              <li><span className="font-medium">Usage Information:</span> Pages visited, features used, time spent on the platform</li>
              <li><span className="font-medium">Cookies:</span> Session cookies and analytics cookies (see our Cookie section below)</li>
            </ul>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">4. How We Use Your Information</h2>
            <p className="text-slate-300 leading-relaxed mb-4">
              We use your personal data for the following purposes:
            </p>
            
            <div className="space-y-4">
              <div className="p-4 bg-slate-800/30 rounded-lg">
                <h4 className="font-medium text-white mb-2">Service Provision</h4>
                <p className="text-slate-400 text-sm">Creating and managing your account, processing contracts, enabling signatures, and facilitating communication between parties</p>
                <p className="text-emerald-400 text-xs mt-1">Legal basis: Contract performance</p>
              </div>
              
              <div className="p-4 bg-slate-800/30 rounded-lg">
                <h4 className="font-medium text-white mb-2">Communication</h4>
                <p className="text-slate-400 text-sm">Sending notifications about contract updates, defects, payments, and important service announcements</p>
                <p className="text-emerald-400 text-xs mt-1">Legal basis: Contract performance, Legitimate interests</p>
              </div>
              
              <div className="p-4 bg-slate-800/30 rounded-lg">
                <h4 className="font-medium text-white mb-2">Service Improvement</h4>
                <p className="text-slate-400 text-sm">Analysing usage patterns to improve our platform, fix bugs, and develop new features</p>
                <p className="text-emerald-400 text-xs mt-1">Legal basis: Legitimate interests</p>
              </div>
              
              <div className="p-4 bg-slate-800/30 rounded-lg">
                <h4 className="font-medium text-white mb-2">Legal Compliance</h4>
                <p className="text-slate-400 text-sm">Complying with legal obligations, responding to legal requests, and protecting our rights</p>
                <p className="text-emerald-400 text-xs mt-1">Legal basis: Legal obligation, Legitimate interests</p>
              </div>
            </div>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">5. Data Sharing</h2>
            <p className="text-slate-300 leading-relaxed mb-4">
              We may share your information with:
            </p>
            <ul className="list-disc list-inside text-slate-300 space-y-2">
              <li><span className="font-medium">Contract Counterparties:</span> Information necessary for contract creation and management is shared with the other party to your contracts</li>
              <li><span className="font-medium">Service Providers:</span> Trusted third parties who assist in operating our platform (hosting, analytics, email delivery)</li>
              <li><span className="font-medium">Legal Requirements:</span> When required by law, court order, or government request</li>
              <li><span className="font-medium">Business Transfers:</span> In connection with a merger, acquisition, or sale of assets</li>
            </ul>
            <div className="mt-4 p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg">
              <p className="text-amber-400 font-medium">
                We never sell your personal data to third parties for marketing purposes.
              </p>
            </div>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">6. Data Security</h2>
            <p className="text-slate-300 leading-relaxed">
              We implement appropriate technical and organisational measures to protect your personal data, including:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
              <li>Encryption of data in transit (TLS/SSL) and at rest</li>
              <li>Secure password hashing using industry-standard algorithms</li>
              <li>Regular security assessments and updates</li>
              <li>Access controls limiting employee access to personal data</li>
              <li>Secure data centres within the UK/EU</li>
            </ul>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">7. Data Retention</h2>
            <p className="text-slate-300 leading-relaxed">
              We retain your personal data for as long as necessary to:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
              <li>Provide our services and maintain your account</li>
              <li>Comply with legal obligations (e.g., contract records may be retained for 6 years under UK limitation periods)</li>
              <li>Resolve disputes and enforce our agreements</li>
            </ul>
            <p className="text-slate-300 leading-relaxed mt-4">
              When you delete your account, we will delete or anonymise your personal data within 90 days, 
              except where retention is required by law.
            </p>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">8. Your Rights</h2>
            <p className="text-slate-300 leading-relaxed mb-4">
              Under UK GDPR, you have the following rights:
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-800/30 rounded-lg">
                <h4 className="font-medium text-white mb-1">Right of Access</h4>
                <p className="text-slate-400 text-sm">Request a copy of your personal data</p>
              </div>
              <div className="p-4 bg-slate-800/30 rounded-lg">
                <h4 className="font-medium text-white mb-1">Right to Rectification</h4>
                <p className="text-slate-400 text-sm">Request correction of inaccurate data</p>
              </div>
              <div className="p-4 bg-slate-800/30 rounded-lg">
                <h4 className="font-medium text-white mb-1">Right to Erasure</h4>
                <p className="text-slate-400 text-sm">Request deletion of your data</p>
              </div>
              <div className="p-4 bg-slate-800/30 rounded-lg">
                <h4 className="font-medium text-white mb-1">Right to Restrict Processing</h4>
                <p className="text-slate-400 text-sm">Request limitation of data processing</p>
              </div>
              <div className="p-4 bg-slate-800/30 rounded-lg">
                <h4 className="font-medium text-white mb-1">Right to Data Portability</h4>
                <p className="text-slate-400 text-sm">Receive your data in a portable format</p>
              </div>
              <div className="p-4 bg-slate-800/30 rounded-lg">
                <h4 className="font-medium text-white mb-1">Right to Object</h4>
                <p className="text-slate-400 text-sm">Object to processing of your data</p>
              </div>
            </div>
            <p className="text-slate-300 leading-relaxed mt-4">
              To exercise any of these rights, please contact us at{' '}
              <a href="mailto:privacy@naileddown.co.uk" className="text-brand-400 hover:text-brand-300">privacy@naileddown.co.uk</a>.
              We will respond within one month.
            </p>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">9. Cookies</h2>
            <p className="text-slate-300 leading-relaxed">
              We use cookies and similar technologies for:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
              <li><span className="font-medium">Essential Cookies:</span> Required for the platform to function (authentication, security)</li>
              <li><span className="font-medium">Analytics Cookies:</span> Help us understand how users interact with our platform</li>
              <li><span className="font-medium">Preference Cookies:</span> Remember your settings and preferences</li>
            </ul>
            <p className="text-slate-300 leading-relaxed mt-4">
              You can control cookies through your browser settings. Disabling essential cookies may affect 
              platform functionality.
            </p>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">10. International Transfers</h2>
            <p className="text-slate-300 leading-relaxed">
              Your data is primarily stored within the UK and European Economic Area (EEA). If we transfer 
              data outside these regions, we ensure appropriate safeguards are in place, such as Standard 
              Contractual Clauses approved by the UK Information Commissioner&apos;s Office (ICO).
            </p>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">11. Children&apos;s Privacy</h2>
            <p className="text-slate-300 leading-relaxed">
              Our Service is not intended for individuals under the age of 18. We do not knowingly collect 
              personal data from children. If you become aware that a child has provided us with personal 
              data, please contact us immediately.
            </p>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">12. Changes to This Policy</h2>
            <p className="text-slate-300 leading-relaxed">
              We may update this Privacy Policy from time to time. We will notify you of any material changes 
              by posting the new Privacy Policy on this page and updating the &ldquo;Last updated&rdquo; date.
            </p>
            <p className="text-slate-300 leading-relaxed mt-4">
              We encourage you to review this Privacy Policy periodically for any changes.
            </p>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">13. Complaints</h2>
            <p className="text-slate-300 leading-relaxed">
              If you have concerns about our use of your personal data, you have the right to lodge a complaint 
              with the UK Information Commissioner&apos;s Office (ICO):
            </p>
            <div className="mt-4 p-4 bg-slate-800/50 rounded-lg">
              <p className="text-slate-300">Information Commissioner&apos;s Office</p>
              <p className="text-slate-400">Wycliffe House, Water Lane</p>
              <p className="text-slate-400">Wilmslow, Cheshire SK9 5AF</p>
              <p className="text-slate-400 mt-2">Website: <a href="https://ico.org.uk" target="_blank" rel="noopener noreferrer" className="text-brand-400 hover:text-brand-300">ico.org.uk</a></p>
            </div>
          </section>

          <section className="card p-8">
            <h2 className="text-2xl font-semibold text-white mb-4">14. Contact Us</h2>
            <p className="text-slate-300 leading-relaxed">
              If you have any questions about this Privacy Policy or our data practices, please contact us:
            </p>
            <div className="mt-4 p-4 bg-slate-800/50 rounded-lg">
              <p className="text-slate-300">Email: <a href="mailto:privacy@naileddown.co.uk" className="text-brand-400 hover:text-brand-300">privacy@naileddown.co.uk</a></p>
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
            <Link href="/policies/terms" className="hover:text-white transition-colors">Terms</Link>
            <Link href="/policies/privacy" className="text-brand-400">Privacy</Link>
            <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

