'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import {
  DocumentTextIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ArrowTrendingUpIcon,
  PlusIcon,
  ArrowRightIcon,
  UserGroupIcon,
  CurrencyPoundIcon,
} from '@heroicons/react/24/outline';
import { useAuthStore } from '@/lib/store';
import { contractsApi, notificationsApi } from '@/lib/api';
import currency from 'currency.js';

interface DashboardStats {
  totalContracts: number;
  activeContracts: number;
  pendingSignatures: number;
  completedThisMonth: number;
  totalValue: number;
}

interface Contract {
  id: number;
  uuid: string;
  jobNickName: string;
  status: string;
  totalCostInc: string;
  createdAt: string;
  owner?: {
    user: { firstName: string; lastName: string };
  };
  trade?: {
    user: { firstName: string; lastName: string };
    companyName?: string;
  };
}

interface Notification {
  id: number;
  type: string;
  description: string;
  link: string;
  markAsRead: boolean;
  sentAt: string;
  actionedBy?: { firstName: string; lastName: string };
}

const statusColors: Record<string, { bg: string; text: string; label: string }> = {
  JOB_DRAFT: { bg: 'bg-slate-500/20', text: 'text-slate-400', label: 'Draft' },
  JOB_FOR_ACCEPTANCE: { bg: 'bg-amber-500/20', text: 'text-amber-400', label: 'Pending Review' },
  CONTRACT_CLIENT_SIGNED: { bg: 'bg-blue-500/20', text: 'text-blue-400', label: 'Awaiting Trade' },
  CONTRACT_BOTH_SIGNED: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', label: 'Active' },
  JOB_COMPLETE: { bg: 'bg-green-500/20', text: 'text-green-400', label: 'Complete' },
  CONTRACT_CANCEL: { bg: 'bg-red-500/20', text: 'text-red-400', label: 'Cancelled' },
};

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalContracts: 0,
    activeContracts: 0,
    pendingSignatures: 0,
    completedThisMonth: 0,
    totalValue: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  const isTrade = user?.roles?.includes('ROLE_TRADE');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [contractsRes, notificationsRes] = await Promise.all([
          contractsApi.list({ limit: 5 }),
          notificationsApi.list({ limit: 5, unreadOnly: true }),
        ]);

        const contractsList = contractsRes.data.data;
        setContracts(contractsList);
        setNotifications(notificationsRes.data.data);

        // Calculate stats
        const active = contractsList.filter((c: Contract) => 
          c.status === 'CONTRACT_BOTH_SIGNED'
        ).length;
        const pending = contractsList.filter((c: Contract) => 
          ['JOB_FOR_ACCEPTANCE', 'CONTRACT_CLIENT_SIGNED'].includes(c.status)
        ).length;
        const completed = contractsList.filter((c: Contract) => 
          c.status === 'JOB_COMPLETE'
        ).length;
        const totalValue = contractsList.reduce((sum: number, c: Contract) => 
          sum + parseFloat(c.totalCostInc || '0'), 0
        );

        setStats({
          totalContracts: contractsRes.data.meta.total,
          activeContracts: active,
          pendingSignatures: pending,
          completedThisMonth: completed,
          totalValue,
        });
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const statCards = [
    {
      label: 'Total Contracts',
      value: stats.totalContracts,
      icon: DocumentTextIcon,
      color: 'text-brand-400',
      bgColor: 'bg-brand-500/10',
    },
    {
      label: 'Active',
      value: stats.activeContracts,
      icon: CheckCircleIcon,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10',
    },
    {
      label: 'Pending Signatures',
      value: stats.pendingSignatures,
      icon: ClockIcon,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10',
    },
    {
      label: 'Total Value',
      value: currency(stats.totalValue, { symbol: '£' }).format(),
      icon: CurrencyPoundIcon,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, {user?.firstName}! 👋
          </h1>
          <p className="text-slate-400 mt-1">
            Here&apos;s what&apos;s happening with your contracts
          </p>
        </div>
        {isTrade && (
          <Link href="/contracts/new" className="btn-primary">
            <PlusIcon className="w-5 h-5" />
            New Contract
          </Link>
        )}
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-400">{stat.label}</p>
                <p className={`text-2xl font-bold mt-1 ${stat.color}`}>
                  {stat.value}
                </p>
              </div>
              <div className={`p-2.5 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Contracts */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white">Recent Contracts</h2>
            <Link href="/contracts" className="text-sm text-brand-400 hover:text-brand-300 flex items-center gap-1">
              View all
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>

          {contracts.length === 0 ? (
            <div className="text-center py-12">
              <DocumentTextIcon className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 mb-4">No contracts yet</p>
              {isTrade && (
                <Link href="/contracts/new" className="btn-primary btn-sm">
                  Create your first contract
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {contracts.map((contract, i) => {
                const status = statusColors[contract.status] || statusColors.JOB_DRAFT;
                const otherParty = isTrade 
                  ? contract.owner?.user 
                  : contract.trade?.user;

                return (
                  <motion.div
                    key={contract.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link
                      href={`/contracts/${contract.uuid}`}
                      className="flex items-center justify-between p-4 rounded-lg bg-slate-800/30 border border-slate-700/30 hover:bg-slate-800/50 hover:border-slate-700/50 transition-all group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center">
                          <DocumentTextIcon className="w-5 h-5 text-slate-400" />
                        </div>
                        <div>
                          <p className="font-medium text-white group-hover:text-brand-400 transition-colors">
                            {contract.jobNickName}
                          </p>
                          <p className="text-sm text-slate-500">
                            {otherParty ? `${otherParty.firstName} ${otherParty.lastName}` : 'No client assigned'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`badge ${status.bg} ${status.text}`}>
                          {status.label}
                        </span>
                        <span className="text-sm text-slate-400 hidden sm:block">
                          {currency(contract.totalCostInc || 0, { symbol: '£' }).format()}
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white">Notifications</h2>
            <Link href="/notifications" className="text-sm text-brand-400 hover:text-brand-300">
              View all
            </Link>
          </div>

          {notifications.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircleIcon className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">All caught up!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notification, i) => (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    href={notification.link || '/notifications'}
                    className="block p-3 rounded-lg bg-slate-800/30 hover:bg-slate-800/50 transition-colors"
                  >
                    <p className="text-sm text-slate-300 line-clamp-2">
                      {notification.description}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {format(new Date(notification.sentAt), 'MMM d, h:mm a')}
                    </p>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      {isTrade && (
        <div className="card">
          <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <Link
              href="/contracts/new"
              className="flex items-center gap-4 p-4 rounded-lg bg-slate-800/30 border border-slate-700/30 hover:bg-slate-800/50 hover:border-brand-500/30 transition-all group"
            >
              <div className="w-10 h-10 rounded-lg bg-brand-500/10 flex items-center justify-center group-hover:bg-brand-500/20 transition-colors">
                <PlusIcon className="w-5 h-5 text-brand-400" />
              </div>
              <div>
                <p className="font-medium text-white">New Contract</p>
                <p className="text-sm text-slate-500">Create a new contract</p>
              </div>
            </Link>
            <Link
              href="/connections"
              className="flex items-center gap-4 p-4 rounded-lg bg-slate-800/30 border border-slate-700/30 hover:bg-slate-800/50 hover:border-brand-500/30 transition-all group"
            >
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                <UserGroupIcon className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="font-medium text-white">Connections</p>
                <p className="text-sm text-slate-500">Manage your clients</p>
              </div>
            </Link>
            <Link
              href="/classifieds"
              className="flex items-center gap-4 p-4 rounded-lg bg-slate-800/30 border border-slate-700/30 hover:bg-slate-800/50 hover:border-brand-500/30 transition-all group"
            >
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center group-hover:bg-amber-500/20 transition-colors">
                <ArrowTrendingUpIcon className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <p className="font-medium text-white">Job Board</p>
                <p className="text-sm text-slate-500">Find new opportunities</p>
              </div>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

