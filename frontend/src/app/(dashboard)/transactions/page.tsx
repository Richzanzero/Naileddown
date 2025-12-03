'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import currency from 'currency.js';
import {
  CurrencyPoundIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  DocumentTextIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  GiftIcon,
  CreditCardIcon,
} from '@heroicons/react/24/outline';
import { transactionsApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

interface Transaction {
  id: number;
  uuid: string;
  token: number;
  amount: string;
  status: number;
  action?: string;
  description?: string;
  transactionNo?: string;
  paymentGateway?: string;
  createdAt: string;
  job?: {
    uuid: string;
    jobNickName: string;
  };
}

interface Subscription {
  id: number;
  name: string;
  stripeId?: string;
  status: string;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
}

interface Referral {
  id: number;
  description?: string;
  createdAt: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    createdAt: string;
  };
}

export default function TransactionsPage() {
  const { user } = useAuthStore();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [referrals, setReferrals] = useState<{ given: Referral[]; received: any }>({ given: [], received: null });
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [activeTab, setActiveTab] = useState<'transactions' | 'subscriptions' | 'referrals'>('transactions');

  useEffect(() => {
    fetchData();
  }, [page]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [transRes, subRes, refRes] = await Promise.all([
        transactionsApi.list({ page, limit: 20 }),
        transactionsApi.subscriptions(),
        transactionsApi.referrals(),
      ]);
      setTransactions(transRes.data.data);
      setTotalPages(transRes.data.meta.totalPages);
      setSubscriptions(subRes.data);
      setReferrals(refRes.data);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getActionIcon = (action?: string) => {
    switch (action) {
      case 'contract':
        return DocumentTextIcon;
      case 'subscription':
        return CreditCardIcon;
      case 'referral':
        return GiftIcon;
      default:
        return CurrencyPoundIcon;
    }
  };

  const getStatusBadge = (status: number) => {
    switch (status) {
      case 1:
        return { bg: 'bg-emerald-500/20', text: 'text-emerald-400', label: 'Complete' };
      case 0:
        return { bg: 'bg-amber-500/20', text: 'text-amber-400', label: 'Pending' };
      default:
        return { bg: 'bg-red-500/20', text: 'text-red-400', label: 'Failed' };
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Transactions</h1>
        <p className="text-slate-400 mt-1">
          View your transaction history and subscriptions
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <p className="text-sm text-slate-400">Token Balance</p>
          <p className="text-2xl font-bold text-white mt-1">{user?.totalToken || 0}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-400">Active Subscriptions</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">
            {subscriptions.filter(s => s.status === 'active').length}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-400">Referrals Made</p>
          <p className="text-2xl font-bold text-blue-400 mt-1">{referrals.given.length}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-400">Your Referral Code</p>
          <p className="text-lg font-mono font-bold text-brand-400 mt-1">{user?.referralCode || 'N/A'}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {['transactions', 'subscriptions', 'referrals'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
              activeTab === tab
                ? 'bg-brand-500/10 text-brand-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Transactions Tab */}
      {activeTab === 'transactions' && (
        <div className="card">
          {transactions.length === 0 ? (
            <div className="text-center py-12">
              <CurrencyPoundIcon className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">No transactions</h3>
              <p className="text-slate-400">Your transaction history will appear here</p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {transactions.map((transaction, i) => {
                  const Icon = getActionIcon(transaction.action);
                  const status = getStatusBadge(transaction.status);
                  const isCredit = parseFloat(transaction.amount) > 0;

                  return (
                    <motion.div
                      key={transaction.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="flex items-center justify-between p-4 rounded-lg bg-slate-800/30 border border-slate-700/30"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          isCredit ? 'bg-emerald-500/10' : 'bg-slate-700'
                        }`}>
                          <Icon className={`w-5 h-5 ${isCredit ? 'text-emerald-400' : 'text-slate-400'}`} />
                        </div>
                        <div>
                          <p className="font-medium text-white">
                            {transaction.description || transaction.action || 'Transaction'}
                          </p>
                          <div className="flex items-center gap-2 text-sm text-slate-500">
                            <span>{format(new Date(transaction.createdAt), 'MMM d, yyyy • h:mm a')}</span>
                            {transaction.job && (
                              <span>• {transaction.job.jobNickName}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`badge ${status.bg} ${status.text}`}>
                          {status.label}
                        </span>
                        <span className={`text-lg font-semibold ${
                          isCredit ? 'text-emerald-400' : 'text-white'
                        }`}>
                          {isCredit ? '+' : ''}{currency(transaction.amount, { symbol: '£' }).format()}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-800">
                  <p className="text-sm text-slate-400">Page {page} of {totalPages}</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPage(page - 1)}
                      disabled={page === 1}
                      className="btn-secondary btn-sm"
                    >
                      <ChevronLeftIcon className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setPage(page + 1)}
                      disabled={page === totalPages}
                      className="btn-secondary btn-sm"
                    >
                      <ChevronRightIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Subscriptions Tab */}
      {activeTab === 'subscriptions' && (
        <div className="card">
          {subscriptions.length === 0 ? (
            <div className="text-center py-12">
              <CreditCardIcon className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">No subscriptions</h3>
              <p className="text-slate-400 mb-6">Subscribe to unlock premium features</p>
              <a href="/subscribe" className="btn-primary">
                View Plans
              </a>
            </div>
          ) : (
            <div className="space-y-4">
              {subscriptions.map((subscription) => (
                <div
                  key={subscription.id}
                  className="p-4 rounded-lg bg-slate-800/30 border border-slate-700/30"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-white">{subscription.name}</h3>
                      {subscription.currentPeriodEnd && (
                        <p className="text-sm text-slate-400 mt-1">
                          {subscription.status === 'active' ? 'Renews' : 'Expired'}{' '}
                          {format(new Date(subscription.currentPeriodEnd), 'MMM d, yyyy')}
                        </p>
                      )}
                    </div>
                    <span className={`badge ${
                      subscription.status === 'active'
                        ? 'badge-green'
                        : 'badge-gray'
                    }`}>
                      {subscription.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Referrals Tab */}
      {activeTab === 'referrals' && (
        <div className="space-y-6">
          {/* Referral Link */}
          <div className="card">
            <h3 className="font-semibold text-white mb-4">Your Referral Link</h3>
            <div className="flex gap-3">
              <input
                type="text"
                readOnly
                value={`${typeof window !== 'undefined' ? window.location.origin : ''}/referral/${user?.referralCode}`}
                className="input flex-1 font-mono text-sm"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/referral/${user?.referralCode}`);
                }}
                className="btn-primary"
              >
                Copy
              </button>
            </div>
            <p className="text-sm text-slate-400 mt-3">
              Share this link with friends to earn rewards when they sign up
            </p>
          </div>

          {/* Referrals Made */}
          <div className="card">
            <h3 className="font-semibold text-white mb-4">
              Your Referrals ({referrals.given.length})
            </h3>
            {referrals.given.length === 0 ? (
              <div className="text-center py-8">
                <GiftIcon className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400">No referrals yet. Share your link to get started!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {referrals.given.map((referral) => (
                  <div
                    key={referral.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-slate-800/30 border border-slate-700/30"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-brand-500/20 flex items-center justify-center">
                        <GiftIcon className="w-5 h-5 text-brand-400" />
                      </div>
                      <div>
                        <p className="font-medium text-white">
                          {referral.user.firstName} {referral.user.lastName}
                        </p>
                        <p className="text-sm text-slate-500">
                          Joined {format(new Date(referral.user.createdAt), 'MMM d, yyyy')}
                        </p>
                      </div>
                    </div>
                    <span className="badge badge-green">Active</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

