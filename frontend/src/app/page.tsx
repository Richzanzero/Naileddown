'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  DocumentTextIcon,
  ShieldCheckIcon,
  CurrencyPoundIcon,
  UserGroupIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  SparklesIcon,
  BoltIcon,
  HandThumbUpIcon,
  ClockIcon,
  GiftIcon,
  RocketLaunchIcon,
} from '@heroicons/react/24/outline';

const features = [
  {
    icon: DocumentTextIcon,
    title: 'Digital Contracts',
    description: 'Create professional contracts in minutes with our intuitive builder. No legal jargon, just clear terms.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Secure Signatures',
    description: 'Legally binding digital signatures. Both parties sign online, anytime, anywhere.',
  },
  {
    icon: CurrencyPoundIcon,
    title: 'Payment Tracking',
    description: 'Set up payment schedules with milestones. Track what\'s due and what\'s paid.',
  },
  {
    icon: UserGroupIcon,
    title: 'Client Management',
    description: 'Keep all your clients in one place. Build lasting relationships with clear communication.',
  },
];

const freeFeatures = [
  { icon: DocumentTextIcon, text: 'Unlimited contracts' },
  { icon: ShieldCheckIcon, text: 'Digital signatures' },
  { icon: CurrencyPoundIcon, text: 'Payment tracking' },
  { icon: UserGroupIcon, text: 'Client network' },
  { icon: ClockIcon, text: 'Job scheduling' },
  { icon: BoltIcon, text: 'Defect management' },
];

const benefits = [
  'No more paper contracts',
  'Get paid faster with clear milestones',
  'Reduce disputes with documented agreements',
  'Professional image for your business',
  'Track all your jobs in one dashboard',
  'Works on any device',
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950" />
      <div className="absolute inset-0 bg-grid-pattern opacity-20" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[800px] bg-emerald-500/10 blur-[150px] rounded-full" />
      <div className="absolute top-1/3 right-0 w-[600px] h-[600px] bg-brand-500/10 blur-[120px] rounded-full" />

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 lg:px-12">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-amber-500 flex items-center justify-center">
            <span className="text-white font-bold text-xl">N</span>
          </div>
          <span className="text-xl font-bold text-white">Naileddown</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/login" className="btn-ghost">
            Sign In
          </Link>
          <Link href="/register" className="btn-primary">
            Get Started — It&apos;s Free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="relative z-10">
        <section className="px-6 pt-12 pb-24 lg:px-12 lg:pt-20">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center max-w-5xl mx-auto"
            >
              {/* FREE Badge - Very Prominent */}
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-emerald-500/20 border-2 border-emerald-500/40 text-emerald-400 font-bold mb-8"
              >
                <GiftIcon className="w-6 h-6" />
                <span className="text-lg">100% FREE — No Catch, No Credit Card</span>
                <SparklesIcon className="w-6 h-6" />
              </motion.div>

              <h1 className="text-5xl lg:text-7xl font-bold text-white leading-tight mb-6">
                Professional Contracts
                <br />
                <span className="relative">
                  <span className="gradient-text">Completely Free</span>
                  <motion.span 
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 0.8, delay: 0.5 }}
                    className="absolute -bottom-2 left-0 h-1 bg-gradient-to-r from-brand-500 to-emerald-500 rounded-full"
                  />
                </span>
              </h1>

              <p className="text-xl lg:text-2xl text-slate-300 mb-6 max-w-3xl mx-auto">
                Create, sign, and manage construction contracts without spending a penny.
                <span className="text-emerald-400 font-semibold"> Forever free</span> for UK trades, contractors, and property owners.
              </p>

              {/* Trust Points */}
              <div className="flex flex-wrap justify-center gap-6 mb-10 text-slate-400">
                <div className="flex items-center gap-2">
                  <CheckCircleIcon className="w-5 h-5 text-emerald-500" />
                  <span>No hidden fees</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircleIcon className="w-5 h-5 text-emerald-500" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircleIcon className="w-5 h-5 text-emerald-500" />
                  <span>Unlimited contracts</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/register" className="btn-free btn-lg group">
                  <RocketLaunchIcon className="w-6 h-6" />
                  Start Using Free Now
                  <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link href="/login" className="btn-secondary btn-lg">
                  Already have an account? Sign In
                </Link>
              </div>

              <p className="mt-8 text-sm text-slate-500">
                Join thousands of UK trades already using Naileddown
              </p>
            </motion.div>

            {/* Dashboard Preview */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="mt-16 relative"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-10 pointer-events-none" />
              <div className="rounded-2xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm overflow-hidden shadow-2xl shadow-emerald-500/5">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800 bg-slate-900/80">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <div className="w-3 h-3 rounded-full bg-green-500/80" />
                  <span className="ml-4 text-xs text-slate-500">Your Dashboard — Free Forever</span>
                </div>
                <div className="p-8 bg-gradient-to-br from-slate-900/50 to-slate-950/50">
                  <div className="grid grid-cols-3 gap-6 mb-8">
                    {[
                      { label: 'Active Contracts', value: '12', color: 'text-brand-400' },
                      { label: 'Pending Signatures', value: '3', color: 'text-amber-400' },
                      { label: 'This Month', value: '£24,500', color: 'text-emerald-400' },
                    ].map((stat, i) => (
                      <div key={i} className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
                        <p className="text-sm text-slate-400">{stat.label}</p>
                        <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-3">
                    {['Kitchen Renovation - Smith', 'Bathroom Refit - Jones', 'Extension - Williams'].map((name, i) => (
                      <div key={i} className="flex items-center justify-between p-4 rounded-lg bg-slate-800/30 border border-slate-700/30">
                        <span className="text-slate-300">{name}</span>
                        <span className={`badge ${['badge-green', 'badge-orange', 'badge-blue'][i]}`}>
                          {['Signed', 'Awaiting', 'Draft'][i]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* What's Included FREE Section */}
        <section className="px-6 py-24 lg:px-12 relative">
          <div className="absolute inset-0 bg-emerald-500/5" />
          <div className="max-w-7xl mx-auto relative">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/20 text-emerald-400 text-sm font-semibold mb-6">
                <GiftIcon className="w-5 h-5" />
                All Features Included
              </div>
              <h2 className="text-4xl lg:text-5xl font-bold text-white mb-4">
                Everything You Need,
                <span className="text-emerald-400"> Zero Cost</span>
              </h2>
              <p className="text-xl text-slate-400 max-w-2xl mx-auto">
                No premium tiers. No paywalls. Every single feature is free for everyone.
              </p>
            </motion.div>

            <motion.div 
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"
            >
              {freeFeatures.map((feature, i) => (
                <motion.div
                  key={feature.text}
                  variants={itemVariants}
                  className="flex flex-col items-center gap-3 p-6 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-emerald-500/30 transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                    <feature.icon className="w-6 h-6 text-emerald-400" />
                  </div>
                  <span className="text-sm font-medium text-slate-300 text-center">{feature.text}</span>
                  <span className="text-xs text-emerald-400 font-bold">FREE</span>
                </motion.div>
              ))}
            </motion.div>

            {/* Big CTA in the middle */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mt-12 text-center"
            >
              <Link href="/register" className="btn-free btn-lg inline-flex">
                <SparklesIcon className="w-5 h-5" />
                Get All Features Free
                <ArrowRightIcon className="w-5 h-5" />
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Why It's Free Section */}
        <section className="px-6 py-24 lg:px-12 bg-slate-900/50">
          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
                &ldquo;Why Is It Free?&rdquo;
              </h2>
              <p className="text-xl text-slate-400">
                We get asked this a lot. Here&apos;s the honest answer.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="card p-8 lg:p-12 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 blur-3xl rounded-full" />
              <div className="relative space-y-6 text-lg text-slate-300">
                <p>
                  <span className="text-white font-semibold">We believe every trade deserves professional tools.</span>{' '}
                  Too many builders, plumbers, electricians, and contractors are stuck with messy paperwork, 
                  verbal agreements, and payment disputes.
                </p>
                <p>
                  Naileddown was built to solve these problems. We&apos;re committed to keeping the core platform 
                  <span className="text-emerald-400 font-semibold"> completely free</span> so that every tradesperson 
                  in the UK can protect their business, regardless of their size or budget.
                </p>
                <p>
                  Our mission is to professionalise the UK trades industry. The more people using proper contracts, 
                  the fewer disputes, the better outcomes for everyone — trades and homeowners alike.
                </p>
                <div className="pt-4 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-brand-500/20 flex items-center justify-center text-2xl">
                    🔨
                  </div>
                  <div>
                    <p className="font-semibold text-white">Built by trades, for trades</p>
                    <p className="text-sm text-slate-400">We understand your challenges firsthand</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section className="px-6 py-24 lg:px-12">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
                Powerful Tools, Simple to Use
              </h2>
              <p className="text-slate-400 max-w-2xl mx-auto">
                From quote to completion, manage every aspect of your contracts
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, i) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="card-hover group"
                >
                  <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center mb-4 group-hover:bg-brand-500/20 transition-colors">
                    <feature.icon className="w-6 h-6 text-brand-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-slate-400 text-sm">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Benefits / Testimonial */}
        <section className="px-6 py-24 lg:px-12">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
                  Why Trades Choose{' '}
                  <span className="gradient-text">Naileddown</span>
                </h2>
                <p className="text-slate-400 mb-8">
                  Join thousands of contractors who&apos;ve simplified their paperwork and 
                  improved their cash flow with professional digital contracts.
                </p>
                <ul className="space-y-4">
                  {benefits.map((benefit, i) => (
                    <motion.li
                      key={benefit}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-center gap-3"
                    >
                      <CheckCircleIcon className="w-6 h-6 text-emerald-500 flex-shrink-0" />
                      <span className="text-slate-300">{benefit}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="relative"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-brand-500/20 to-emerald-500/20 blur-3xl" />
                <div className="relative card p-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-full bg-brand-500/20 flex items-center justify-center">
                      <span className="text-2xl">👷</span>
                    </div>
                    <div>
                      <p className="font-semibold text-white">Mike Thompson</p>
                      <p className="text-sm text-slate-400">Thompson Builders Ltd</p>
                    </div>
                  </div>
                  <p className="text-slate-300 italic mb-4">
                    &ldquo;I couldn&apos;t believe it was free. Naileddown has transformed how I run my business. 
                    No more chasing signatures or arguments about what was agreed. Everything&apos;s clear, 
                    professional, and I get paid faster.&rdquo;
                  </p>
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className="text-amber-400">★</span>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-6 py-24 lg:px-12">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="card p-12 relative overflow-hidden border-emerald-500/20"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-transparent to-brand-500/10" />
              <div className="absolute top-4 right-4">
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/20 text-emerald-400 text-sm font-bold">
                  <GiftIcon className="w-4 h-4" />
                  100% FREE
                </span>
              </div>
              <div className="relative">
                <h2 className="text-3xl lg:text-5xl font-bold text-white mb-4">
                  Ready to Go Professional?
                </h2>
                <p className="text-xl text-slate-400 mb-8 max-w-xl mx-auto">
                  Create your first contract in minutes. No credit card. No fees. 
                  <span className="text-emerald-400 font-semibold"> Free forever.</span>
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Link href="/register" className="btn-free btn-xl">
                    <RocketLaunchIcon className="w-6 h-6" />
                    Sign Up Free — Takes 30 Seconds
                    <ArrowRightIcon className="w-5 h-5" />
                  </Link>
                </div>
                <div className="flex flex-wrap justify-center gap-6 mt-8 text-sm text-slate-500">
                  <span className="flex items-center gap-1">
                    <CheckCircleIcon className="w-4 h-4 text-emerald-500" />
                    No credit card
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircleIcon className="w-4 h-4 text-emerald-500" />
                    No trial period
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircleIcon className="w-4 h-4 text-emerald-500" />
                    Free forever
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Footer */}
        <footer className="px-6 py-12 lg:px-12 border-t border-slate-800">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-amber-500 flex items-center justify-center">
                  <span className="text-white font-bold">N</span>
                </div>
                <span className="font-semibold text-white">Naileddown</span>
                <span className="badge badge-green">Free</span>
              </div>
              <div className="flex items-center gap-6 text-sm text-slate-400">
                <Link href="/policies/terms" className="hover:text-white transition-colors">Terms</Link>
                <Link href="/policies/privacy" className="hover:text-white transition-colors">Privacy</Link>
                <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
              </div>
              <p className="text-sm text-slate-500">
                © {new Date().getFullYear()} Naileddown. Free for UK trades.
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
