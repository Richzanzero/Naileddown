'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  ClipboardDocumentListIcon,
  PlusIcon,
  MapPinIcon,
  CurrencyPoundIcon,
  ClockIcon,
  ChatBubbleLeftRightIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
} from '@heroicons/react/24/outline';
import { classifiedsApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

interface Classified {
  id: number;
  uuid: string;
  title: string;
  type?: string;
  details?: string;
  budget?: string;
  timeline?: string;
  status: string;
  address?: {
    town?: string;
    postcode?: string;
  };
  images?: string[];
  createdAt: string;
  user: {
    firstName: string;
    lastName: string;
    profileImage?: string;
  };
  _count?: {
    quotes: number;
    interests: number;
  };
}

const budgetOptions = [
  { value: '', label: 'Any Budget' },
  { value: '1', label: 'Under £100' },
  { value: '2', label: 'Under £250' },
  { value: '3', label: 'Under £500' },
  { value: '4', label: 'Under £1,000' },
  { value: '5', label: 'Under £2,000' },
  { value: '6', label: 'Under £4,000' },
  { value: '7', label: 'Under £8,000' },
  { value: '8', label: 'Over £10,000' },
];

const typeOptions = [
  { value: '', label: 'All Types' },
  { value: 'Bathroom Fitting', label: 'Bathroom Fitting' },
  { value: 'Building', label: 'Building' },
  { value: 'Carpentry', label: 'Carpentry / Joinery' },
  { value: 'Electrics', label: 'Electrics' },
  { value: 'Flooring', label: 'Flooring' },
  { value: 'Landscaping', label: 'Landscaping' },
  { value: 'Heating', label: 'Heating / Gas Work' },
  { value: 'Painting', label: 'Painting & Decorating' },
  { value: 'Plastering', label: 'Plastering' },
  { value: 'Plumbing', label: 'Plumbing' },
  { value: 'Roofing', label: 'Roofing' },
  { value: 'Other', label: 'Other' },
];

export default function ClassifiedsPage() {
  const { user } = useAuthStore();
  const [classifieds, setClassifieds] = useState<Classified[]>([]);
  const [myClassifieds, setMyClassifieds] = useState<Classified[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'browse' | 'my'>('browse');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [budgetFilter, setBudgetFilter] = useState('');

  const isTrade = user?.roles?.includes('ROLE_TRADE');

  useEffect(() => {
    fetchData();
  }, [typeFilter, budgetFilter]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [allRes, myRes] = await Promise.all([
        classifiedsApi.list({ type: typeFilter || undefined, budget: budgetFilter || undefined }),
        classifiedsApi.my(),
      ]);
      setClassifieds(allRes.data.data || []);
      setMyClassifieds(myRes.data || []);
    } catch (error) {
      console.error('Failed to fetch classifieds:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterInterest = async (id: number) => {
    try {
      await classifiedsApi.registerInterest(id);
      toast.success('Interest registered!');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to register interest');
    }
  };

  const filteredClassifieds = classifieds.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.details?.toLowerCase().includes(search.toLowerCase())
  );

  const displayList = activeTab === 'browse' ? filteredClassifieds : myClassifieds;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Job Board</h1>
          <p className="text-slate-400 mt-1">
            {isTrade ? 'Find work opportunities' : 'Post jobs and receive quotes'}
          </p>
        </div>
        {!isTrade && (
          <Link href="/classifieds/new" className="btn-primary">
            <PlusIcon className="w-5 h-5" />
            Post a Job
          </Link>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('browse')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'browse'
              ? 'bg-brand-500/10 text-brand-400'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          {isTrade ? 'Browse Jobs' : 'All Jobs'}
        </button>
        <button
          onClick={() => setActiveTab('my')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'my'
              ? 'bg-brand-500/10 text-brand-400'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          {isTrade ? 'Quoted Jobs' : 'My Posts'}
        </button>
      </div>

      {/* Filters */}
      {activeTab === 'browse' && (
        <div className="card p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="text"
                placeholder="Search jobs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input pl-10"
              />
            </div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="input w-auto min-w-[160px]"
            >
              {typeOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <select
              value={budgetFilter}
              onChange={(e) => setBudgetFilter(e.target.value)}
              className="input w-auto min-w-[140px]"
            >
              {budgetOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Job List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
        </div>
      ) : displayList.length === 0 ? (
        <div className="card text-center py-16">
          <ClipboardDocumentListIcon className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">
            {activeTab === 'browse' ? 'No jobs found' : 'No posts yet'}
          </h3>
          <p className="text-slate-400 mb-6">
            {activeTab === 'browse'
              ? 'Try adjusting your filters'
              : isTrade
              ? "You haven't quoted on any jobs yet"
              : 'Post a job to receive quotes from trades'}
          </p>
          {activeTab === 'my' && !isTrade && (
            <Link href="/classifieds/new" className="btn-primary">
              <PlusIcon className="w-5 h-5" />
              Post a Job
            </Link>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {displayList.map((classified, i) => (
            <motion.div
              key={classified.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <Link
                href={`/classifieds/${classified.uuid}`}
                className="card-hover block h-full"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center flex-shrink-0">
                    <ClipboardDocumentListIcon className="w-6 h-6 text-brand-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-white line-clamp-1">
                        {classified.title}
                      </h3>
                      {classified.type && (
                        <span className="badge badge-blue flex-shrink-0">
                          {classified.type}
                        </span>
                      )}
                    </div>
                    {classified.details && (
                      <p className="text-sm text-slate-400 mt-1 line-clamp-2">
                        {classified.details}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-500">
                      {classified.address?.town && (
                        <span className="flex items-center gap-1">
                          <MapPinIcon className="w-3.5 h-3.5" />
                          {classified.address.town}
                        </span>
                      )}
                      {classified.budget && (
                        <span className="flex items-center gap-1">
                          <CurrencyPoundIcon className="w-3.5 h-3.5" />
                          {budgetOptions.find(b => b.value === classified.budget)?.label || classified.budget}
                        </span>
                      )}
                      {classified._count && (
                        <span className="flex items-center gap-1">
                          <ChatBubbleLeftRightIcon className="w-3.5 h-3.5" />
                          {classified._count.quotes} quote{classified._count.quotes !== 1 ? 's' : ''}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <ClockIcon className="w-3.5 h-3.5" />
                        {format(new Date(classified.createdAt), 'MMM d')}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

