'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import currency from 'currency.js';
import {
  ClipboardDocumentListIcon,
  MapPinIcon,
  CurrencyPoundIcon,
  ClockIcon,
  UserIcon,
  ArrowLeftIcon,
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  XCircleIcon,
  PaperAirplaneIcon,
} from '@heroicons/react/24/outline';
import { classifiedsApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

interface Quote {
  id: number;
  uuid: string;
  status: string;
  quote: any;
  createdAt: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    profileImage?: string;
    trade?: {
      companyName?: string;
    };
  };
}

interface Classified {
  id: number;
  uuid: string;
  title: string;
  type?: string;
  details?: string;
  budget?: string;
  timeline?: string;
  status: string;
  address?: any;
  images?: string[];
  documents?: string[];
  createdAt: string;
  user: {
    id: number;
    firstName: string;
    lastName: string;
    profileImage?: string;
  };
  quotes?: Quote[];
}

const budgetLabels: Record<string, string> = {
  '1': 'Under £100',
  '2': 'Under £250',
  '3': 'Under £500',
  '4': 'Under £1,000',
  '5': 'Under £2,000',
  '6': 'Under £4,000',
  '7': 'Under £8,000',
  '8': 'Over £10,000',
};

const timelineLabels: Record<string, string> = {
  '1': 'ASAP',
  '2': 'Within 2 days',
  '3': 'Within 2 weeks',
  '4': 'Within 2 months',
  '5': 'Flexible',
};

export default function ClassifiedDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const [classified, setClassified] = useState<Classified | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [quoteAmount, setQuoteAmount] = useState('');
  const [quoteMessage, setQuoteMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isTrade = user?.roles?.includes('ROLE_TRADE');
  const isOwner = classified?.user.id === user?.id;

  useEffect(() => {
    fetchClassified();
  }, [params.id]);

  const fetchClassified = async () => {
    try {
      const response = await classifiedsApi.get(params.id as string);
      setClassified(response.data);
    } catch (error) {
      console.error('Failed to fetch classified:', error);
      toast.error('Failed to load job');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classified || !quoteAmount) return;

    setIsSubmitting(true);
    try {
      await classifiedsApi.submitQuote(classified.id, {
        amount: quoteAmount,
        message: quoteMessage,
      });
      toast.success('Quote submitted!');
      setShowQuoteModal(false);
      fetchClassified();
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to submit quote');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAcceptQuote = async (quoteId: number) => {
    try {
      await classifiedsApi.acceptQuote(quoteId);
      toast.success('Quote accepted!');
      fetchClassified();
    } catch (error) {
      toast.error('Failed to accept quote');
    }
  };

  const handleRejectQuote = async (quoteId: number) => {
    try {
      await classifiedsApi.rejectQuote(quoteId);
      toast.success('Quote rejected');
      fetchClassified();
    } catch (error) {
      toast.error('Failed to reject quote');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!classified) {
    return (
      <div className="text-center py-16">
        <ClipboardDocumentListIcon className="w-16 h-16 text-slate-600 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-white mb-2">Job Not Found</h2>
        <p className="text-slate-400 mb-6">This job posting doesn&apos;t exist.</p>
        <Link href="/classifieds" className="btn-primary">
          Back to Job Board
        </Link>
      </div>
    );
  }

  const hasQuoted = classified.quotes?.some(q => q.user.email === user?.email);

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/classifieds"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-4"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Job Board
        </Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-white">{classified.title}</h1>
                {classified.type && (
                  <span className="badge badge-blue mt-2">{classified.type}</span>
                )}
              </div>
              <span className={`badge ${
                classified.status === 'active' ? 'badge-green' : 'badge-gray'
              }`}>
                {classified.status}
              </span>
            </div>

            {classified.details && (
              <div className="mb-6">
                <h3 className="text-sm font-medium text-slate-400 mb-2">Job Description</h3>
                <p className="text-slate-300 whitespace-pre-wrap">{classified.details}</p>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              {classified.budget && (
                <div className="flex items-center gap-3">
                  <CurrencyPoundIcon className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-slate-500">Budget</p>
                    <p className="text-white">{budgetLabels[classified.budget] || classified.budget}</p>
                  </div>
                </div>
              )}
              {classified.timeline && (
                <div className="flex items-center gap-3">
                  <ClockIcon className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-slate-500">Timeline</p>
                    <p className="text-white">{timelineLabels[classified.timeline] || classified.timeline}</p>
                  </div>
                </div>
              )}
              {classified.address?.town && (
                <div className="flex items-center gap-3">
                  <MapPinIcon className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-slate-500">Location</p>
                    <p className="text-white">{classified.address.town}</p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-3">
                <ClockIcon className="w-5 h-5 text-slate-400" />
                <div>
                  <p className="text-slate-500">Posted</p>
                  <p className="text-white">{format(new Date(classified.createdAt), 'MMM d, yyyy')}</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Quotes Section (for owner) */}
          {isOwner && classified.quotes && classified.quotes.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="card"
            >
              <h2 className="text-lg font-semibold text-white mb-4">
                Quotes Received ({classified.quotes.length})
              </h2>
              <div className="space-y-4">
                {classified.quotes.map((quote) => (
                  <div
                    key={quote.id}
                    className="p-4 rounded-lg bg-slate-800/30 border border-slate-700/30"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-brand-500/20 flex items-center justify-center">
                          <span className="text-brand-400 font-medium">
                            {quote.user.firstName[0]}{quote.user.lastName[0]}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-white">
                            {quote.user.trade?.companyName || `${quote.user.firstName} ${quote.user.lastName}`}
                          </p>
                          <p className="text-sm text-slate-500">
                            {format(new Date(quote.createdAt), 'MMM d, yyyy')}
                          </p>
                        </div>
                      </div>
                      {quote.quote?.amount && (
                        <span className="text-lg font-bold text-brand-400">
                          {currency(quote.quote.amount, { symbol: '£' }).format()}
                        </span>
                      )}
                    </div>
                    {quote.quote?.message && (
                      <p className="text-slate-300 mt-3">{quote.quote.message}</p>
                    )}
                    {quote.status === 'pending' && (
                      <div className="flex gap-2 mt-4">
                        <button
                          onClick={() => handleAcceptQuote(quote.id)}
                          className="btn-primary btn-sm"
                        >
                          <CheckCircleIcon className="w-4 h-4" />
                          Accept
                        </button>
                        <button
                          onClick={() => handleRejectQuote(quote.id)}
                          className="btn-secondary btn-sm"
                        >
                          <XCircleIcon className="w-4 h-4" />
                          Decline
                        </button>
                      </div>
                    )}
                    {quote.status !== 'pending' && (
                      <span className={`badge mt-3 ${
                        quote.status === 'accepted' ? 'badge-green' : 'badge-red'
                      }`}>
                        {quote.status}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Posted By */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <h3 className="font-semibold text-white mb-4">Posted By</h3>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-brand-500/20 flex items-center justify-center">
                <UserIcon className="w-6 h-6 text-brand-400" />
              </div>
              <div>
                <p className="font-medium text-white">
                  {classified.user.firstName} {classified.user.lastName}
                </p>
                <p className="text-sm text-slate-500">Homeowner</p>
              </div>
            </div>
          </motion.div>

          {/* Quote Button (for trades) */}
          {isTrade && !isOwner && classified.status === 'active' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="card"
            >
              {hasQuoted ? (
                <div className="text-center">
                  <CheckCircleIcon className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
                  <p className="text-white font-medium">Quote Submitted</p>
                  <p className="text-sm text-slate-400 mt-1">
                    Waiting for the customer to respond
                  </p>
                </div>
              ) : (
                <>
                  <h3 className="font-semibold text-white mb-4">Interested?</h3>
                  <p className="text-sm text-slate-400 mb-4">
                    Submit a quote to let the homeowner know you&apos;re available for this job.
                  </p>
                  <button
                    onClick={() => setShowQuoteModal(true)}
                    className="btn-primary w-full"
                  >
                    <PaperAirplaneIcon className="w-5 h-5" />
                    Submit Quote
                  </button>
                </>
              )}
            </motion.div>
          )}
        </div>
      </div>

      {/* Quote Modal */}
      {showQuoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowQuoteModal(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-md card"
          >
            <h3 className="text-lg font-semibold text-white mb-4">Submit Quote</h3>
            <form onSubmit={handleSubmitQuote}>
              <div className="mb-4">
                <label className="label">Quote Amount</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">£</span>
                  <input
                    type="number"
                    step="0.01"
                    value={quoteAmount}
                    onChange={(e) => setQuoteAmount(e.target.value)}
                    placeholder="0.00"
                    className="input pl-8"
                    required
                  />
                </div>
              </div>
              <div className="mb-4">
                <label className="label">Message (optional)</label>
                <textarea
                  rows={4}
                  value={quoteMessage}
                  onChange={(e) => setQuoteMessage(e.target.value)}
                  placeholder="Introduce yourself and explain why you're the right person for this job..."
                  className="input resize-none"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowQuoteModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary flex-1"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Quote'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

