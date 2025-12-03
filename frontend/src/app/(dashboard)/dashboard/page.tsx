'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import {
  DocumentTextIcon,
  ClockIcon,
  CheckCircleIcon,
  PlusIcon,
  CurrencyPoundIcon,
} from '@heroicons/react/24/outline';
import { useAuthStore } from '@/lib/store';
import { contractsApi, notificationsApi } from '@/lib/api';
import currency from 'currency.js';

interface DashboardStats {
  totalContracts: number;
  activeContracts: number;
  pendingSignatures: number;
  totalValue: number;
}

interface Contract {
  id: number;
  uuid: string;
  jobNickName: string;
  status: string;
  totalCostInc: string;
  createdAt: string;
  owner?: { user: { firstName: string; lastName: string } };
  trade?: { user: { firstName: string; lastName: string }; companyName?: string };
}

interface Notification {
  id: number;
  type: string;
  description: string;
  link: string;
  markAsRead: boolean;
  sentAt: string;
}

const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
  JOB_DRAFT: { bg: 'bg-stone-200', text: 'text-stone-700', label: 'Draft' },
  JOB_FOR_ACCEPTANCE: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending' },
  CONTRACT_CLIENT_SIGNED: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Awaiting' },
  CONTRACT_BOTH_SIGNED: { bg: 'bg-green-100', text: 'text-green-800', label: 'Active' },
  JOB_COMPLETE: { bg: 'bg-green-100', text: 'text-green-800', label: 'Complete' },
  CONTRACT_CANCEL: { bg: 'bg-red-100', text: 'text-red-800', label: 'Cancelled' },
};

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalContracts: 0,
    activeContracts: 0,
    pendingSignatures: 0,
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

        const active = contractsList.filter((c: Contract) => c.status === 'CONTRACT_BOTH_SIGNED').length;
        const pending = contractsList.filter((c: Contract) => 
          ['JOB_FOR_ACCEPTANCE', 'CONTRACT_CLIENT_SIGNED'].includes(c.status)
        ).length;
        const totalValue = contractsList.reduce((sum: number, c: Contract) => 
          sum + parseFloat(c.totalCostInc || '0'), 0
        );

        setStats({
          totalContracts: contractsRes.data.meta.total,
          activeContracts: active,
          pendingSignatures: pending,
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <p className="text-stone-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-stone-900">
            Welcome back, {user?.firstName}
          </h1>
          <p className="text-stone-500 text-sm">Your contracts at a glance</p>
        </div>
        {isTrade && (
          <Link href="/contracts/new" className="btn-primary">
            <PlusIcon className="w-4 h-4" />
            New Contract
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-stone-100 rounded">
              <DocumentTextIcon className="w-5 h-5 text-stone-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-stone-900">{stats.totalContracts}</p>
              <p className="text-xs text-stone-500 uppercase font-semibold">Contracts</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded">
              <CheckCircleIcon className="w-5 h-5 text-green-700" />
            </div>
            <div>
              <p className="text-2xl font-bold text-stone-900">{stats.activeContracts}</p>
              <p className="text-xs text-stone-500 uppercase font-semibold">Active</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 rounded">
              <ClockIcon className="w-5 h-5 text-yellow-700" />
            </div>
            <div>
              <p className="text-2xl font-bold text-stone-900">{stats.pendingSignatures}</p>
              <p className="text-xs text-stone-500 uppercase font-semibold">Pending</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded">
              <CurrencyPoundIcon className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <p className="text-2xl font-bold text-stone-900">
                {currency(stats.totalValue, { symbol: '£', precision: 0 }).format()}
              </p>
              <p className="text-xs text-stone-500 uppercase font-semibold">Value</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Contracts */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-stone-900">Recent Contracts</h2>
            <Link href="/contracts" className="text-sm text-amber-700 hover:text-amber-800 font-medium">
              View all →
            </Link>
          </div>

          {contracts.length === 0 ? (
            <div className="text-center py-10">
              <DocumentTextIcon className="w-10 h-10 text-stone-300 mx-auto mb-2" />
              <p className="text-stone-500">No contracts yet</p>
              {isTrade && (
                <Link href="/contracts/new" className="btn-primary btn-sm mt-4">
                  Create your first contract
                </Link>
              )}
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {contracts.map((contract) => {
                const status = statusConfig[contract.status] || statusConfig.JOB_DRAFT;
                const otherParty = isTrade ? contract.owner?.user : contract.trade?.user;

                return (
                  <Link
                    key={contract.id}
                    href={`/contracts/${contract.uuid}`}
                    className="flex items-center justify-between py-3 hover:bg-stone-50 -mx-5 px-5 transition-colors"
                  >
                    <div>
                      <p className="font-semibold text-stone-900 text-sm">{contract.jobNickName}</p>
                      <p className="text-xs text-stone-500">
                        {otherParty ? `${otherParty.firstName} ${otherParty.lastName}` : 'No client'}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`badge ${status.bg} ${status.text}`}>
                        {status.label}
                      </span>
                      <span className="text-sm font-semibold text-stone-700 hidden sm:block">
                        {currency(contract.totalCostInc || 0, { symbol: '£' }).format()}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Activity */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-stone-900">Activity</h2>
            <Link href="/notifications" className="text-sm text-amber-700 hover:text-amber-800 font-medium">
              View all
            </Link>
          </div>

          {notifications.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircleIcon className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <p className="text-sm text-stone-500">All caught up!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notification) => (
                <Link
                  key={notification.id}
                  href={notification.link || '/notifications'}
                  className="block p-3 rounded bg-stone-50 hover:bg-stone-100 transition-colors"
                >
                  <p className="text-sm text-stone-700 line-clamp-2">{notification.description}</p>
                  <p className="text-xs text-stone-400 mt-1">
                    {format(new Date(notification.sentAt), 'd MMM, h:mm a')}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
