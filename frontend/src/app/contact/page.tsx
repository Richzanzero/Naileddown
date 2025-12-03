'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowLeftIcon,
  EnvelopeIcon,
  ChatBubbleLeftRightIcon,
  QuestionMarkCircleIcon,
  BugAntIcon,
  LightBulbIcon,
  BuildingOfficeIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

const contactReasons = [
  {
    id: 'general',
    icon: ChatBubbleLeftRightIcon,
    title: 'General Enquiry',
    description: 'Questions about Naileddown or how to get started',
  },
  {
    id: 'support',
    icon: QuestionMarkCircleIcon,
    title: 'Technical Support',
    description: 'Help with using the platform or your account',
  },
  {
    id: 'bug',
    icon: BugAntIcon,
    title: 'Report a Bug',
    description: 'Something not working correctly?',
  },
  {
    id: 'feature',
    icon: LightBulbIcon,
    title: 'Feature Request',
    description: 'Suggest a new feature or improvement',
  },
  {
    id: 'business',
    icon: BuildingOfficeIcon,
    title: 'Business Enquiry',
    description: 'Partnerships, press, or business opportunities',
  },
];

export default function ContactPage() {
  const [selectedReason, setSelectedReason] = useState('general');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate form submission
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card p-12 text-center max-w-lg"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
            <CheckCircleIcon className="w-10 h-10 text-emerald-400" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Message Sent!</h2>
          <p className="text-slate-400 mb-8">
            Thank you for getting in touch. We&apos;ll get back to you as soon as possible, 
            usually within 1-2 business days.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/" className="btn-primary">
              Back to Home
            </Link>
            <button
              onClick={() => {
                setIsSubmitted(false);
                setFormData({ name: '', email: '', subject: '', message: '' });
              }}
              className="btn-secondary"
            >
              Send Another Message
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Background effects */}
      <div className="absolute inset-0 bg-grid-pattern opacity-10" />
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-brand-500/10 blur-[150px] rounded-full" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-emerald-500/10 blur-[120px] rounded-full" />

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 lg:px-12 border-b border-slate-800">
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
      <main className="relative z-10 max-w-6xl mx-auto px-6 py-16 lg:px-12">
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">Get in Touch</h1>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              Have a question, feedback, or need help? We&apos;re here for you.
              Our team typically responds within 1-2 business days.
            </p>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-5 gap-12">
          {/* Contact Reasons */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2"
          >
            <h2 className="text-lg font-semibold text-white mb-4">What can we help with?</h2>
            <div className="space-y-3">
              {contactReasons.map((reason) => (
                <button
                  key={reason.id}
                  onClick={() => setSelectedReason(reason.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    selectedReason === reason.id
                      ? 'bg-brand-500/10 border-brand-500/50 text-white'
                      : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      selectedReason === reason.id ? 'bg-brand-500/20' : 'bg-slate-800'
                    }`}>
                      <reason.icon className={`w-5 h-5 ${
                        selectedReason === reason.id ? 'text-brand-400' : 'text-slate-500'
                      }`} />
                    </div>
                    <div>
                      <p className={`font-medium ${selectedReason === reason.id ? 'text-white' : ''}`}>
                        {reason.title}
                      </p>
                      <p className="text-sm text-slate-500">{reason.description}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Direct Email */}
            <div className="mt-8 p-6 rounded-xl bg-slate-900/50 border border-slate-800">
              <h3 className="text-sm font-medium text-slate-400 mb-3">Prefer email?</h3>
              <a
                href="mailto:hello@naileddown.co.uk"
                className="flex items-center gap-3 text-white hover:text-brand-400 transition-colors"
              >
                <EnvelopeIcon className="w-5 h-5" />
                <span className="font-medium">hello@naileddown.co.uk</span>
              </a>
            </div>

            {/* Response Time */}
            <div className="mt-4 p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <p className="text-sm text-emerald-400">
                <span className="font-medium">Average response time:</span> 24 hours
              </p>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-3"
          >
            <form onSubmit={handleSubmit} className="card p-8">
              <h2 className="text-xl font-semibold text-white mb-6">Send us a message</h2>
              
              <div className="grid sm:grid-cols-2 gap-6 mb-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-slate-400 mb-2">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    className="input w-full"
                    placeholder="John Smith"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-400 mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="input w-full"
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              <div className="mb-6">
                <label htmlFor="subject" className="block text-sm font-medium text-slate-400 mb-2">
                  Subject *
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  required
                  value={formData.subject}
                  onChange={handleInputChange}
                  className="input w-full"
                  placeholder="How can we help you?"
                />
              </div>

              <div className="mb-6">
                <label htmlFor="message" className="block text-sm font-medium text-slate-400 mb-2">
                  Message *
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={6}
                  value={formData.message}
                  onChange={handleInputChange}
                  className="input w-full resize-none"
                  placeholder="Tell us more about your enquiry..."
                />
              </div>

              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  * Required fields
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary btn-lg"
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      Sending...
                    </>
                  ) : (
                    'Send Message'
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>

        {/* FAQ Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-20"
        >
          <h2 className="text-2xl font-bold text-white text-center mb-8">Frequently Asked Questions</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              {
                q: 'Is Naileddown really free?',
                a: 'Yes! Naileddown is 100% free to use. There are no hidden fees, no premium tiers, and no credit card required. We believe every trade deserves professional tools.',
              },
              {
                q: 'How do I get started?',
                a: 'Simply click "Get Started" on our homepage and create a free account. You can create your first contract in minutes using our intuitive builder.',
              },
              {
                q: 'Are the contracts legally binding?',
                a: 'Yes, contracts created and signed through Naileddown are intended to be legally binding under UK law. However, we recommend seeking legal advice for complex or high-value contracts.',
              },
              {
                q: 'Can I use Naileddown on my phone?',
                a: 'Absolutely! Naileddown is fully responsive and works on any device - desktop, tablet, or mobile. Create and sign contracts on the go.',
              },
            ].map((faq, i) => (
              <div key={i} className="card p-6">
                <h3 className="font-semibold text-white mb-2">{faq.q}</h3>
                <p className="text-slate-400 text-sm">{faq.a}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 px-6 py-8 lg:px-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-500">© {new Date().getFullYear()} Naileddown. Free for UK trades.</p>
          <div className="flex items-center gap-6 text-sm text-slate-400">
            <Link href="/policies/terms" className="hover:text-white transition-colors">Terms</Link>
            <Link href="/policies/privacy" className="hover:text-white transition-colors">Privacy</Link>
            <Link href="/contact" className="text-brand-400">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

