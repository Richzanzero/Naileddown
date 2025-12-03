'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import {
  DocumentTextIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  EllipsisHorizontalIcon,
  ArchiveBoxIcon,
  TrashIcon,
  EyeIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MapPinIcon,
  CalendarIcon,
  ExclamationTriangleIcon,
  FunnelIcon,
} from '@heroicons/react/24/outline';
import { useAuthStore } from '@/lib/store';
import { contractsApi } from '@/lib/api';
import currency from 'currency.js';
import toast from 'react-hot-toast';

interface Contract {
  id: number;
  uuid: string;
  jobNickName: string;
  status: string;
  totalCostInc: string;
  createdAt: string;
  startDate?: string;
  completionDate?: string;
  owner?: {
    user: { firstName: string; lastName: string; email: string; profileImage?: string };
  };
  trade?: {
    user: { firstName: string; lastName: string; email: string; profileImage?: string };
    companyName?: string;
  };
  siteAddress?: {
    addressLine1?: string;
    addressTown?: string;
    addressPostcode?: string;
  };
  _count?: {
    defects: number;
    changeRequests: number;
  };
}

const statusConfig: Record<string, { bg: string; text: string; label: string; dot: string }> = {
  JOB_DRAFT: { bg: 'bg-slate-500/15', text: 'text-slate-400', label: 'Draft', dot: 'bg-slate-400' },
  JOB_FOR_ACCEPTANCE: { bg: 'bg-amber-500/15', text: 'text-amber-400', label: 'Pending Review', dot: 'bg-amber-400' },
  JOB_ACCEPTED: { bg: 'bg-blue-500/15', text: 'text-blue-400', label: 'Accepted', dot: 'bg-blue-400' },
  JOB_REJECTED: { bg: 'bg-red-500/15', text: 'text-red-400', label: 'Rejected', dot: 'bg-red-400' },
  CONTRACT_CLIENT_SIGNED: { bg: 'bg-blue-500/15', text: 'text-blue-400', label: 'Client Signed', dot: 'bg-blue-400' },
  CONTRACT_TRADE_SIGNED: { bg: 'bg-blue-500/15', text: 'text-blue-400', label: 'Trade Signed', dot: 'bg-blue-400' },
  CONTRACT_BOTH_SIGNED: { bg: 'bg-teal-500/15', text: 'text-teal-400', label: 'Live', dot: 'bg-teal-400' },
  CONTRACT_TRADE_MARKED_COMPLETE: { bg: 'bg-cyan-500/15', text: 'text-cyan-400', label: 'Pending Confirmation', dot: 'bg-cyan-400' },
  JOB_COMPLETE: { bg: 'bg-emerald-500/15', text: 'text-emerald-400', label: 'Complete', dot: 'bg-emerald-400' },
  JOB_COMPLETE_POST_DEFECTS: { bg: 'bg-emerald-500/15', text: 'text-emerald-400', label: 'Complete', dot: 'bg-emerald-400' },
  CONTRACT_TERMINATION_NOTICE: { bg: 'bg-orange-500/15', text: 'text-orange-400', label: 'Termination Notice', dot: 'bg-orange-400' },
  CONTRACT_TERMINATED: { bg: 'bg-red-500/15', text: 'text-red-400', label: 'Terminated', dot: 'bg-red-400' },
  CONTRACT_CANCEL: { bg: 'bg-red-500/15', text: 'text-red-400', label: 'Cancelled', dot: 'bg-red-400' },
  CONTRACT_OVERRUN: { bg: 'bg-orange-500/15', text: 'text-orange-400', label: 'Overrun', dot: 'bg-orange-400' },
  JOB_ARCHIVED: { bg: 'bg-slate-500/15', text: 'text-slate-400', label: 'Archived', dot: 'bg-slate-400' },
};

const statusFilters = [
  { value: '', label: 'All Contracts' },
  { value: 'JOB_DRAFT', label: 'Drafts' },
  { value: 'JOB_FOR_ACCEPTANCE', label: 'Pending Review' },
  { value: 'CONTRACT_BOTH_SIGNED', label: 'Live' },
  { value: 'JOB_COMPLETE', label: 'Complete' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0 },
};

export default function ContractsPage() {
  const { user } = useAuthStore();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [menuOpen, setMenuOpen] = useState<number | null>(null);

  const isTrade = user?.roles?.includes('ROLE_TRADE');

  useEffect(() => {
    fetchContracts();
  }, [page, statusFilter, showArchived]);

  const fetchContracts = async () => {
    setIsLoading(true);
    try {
      const response = await contractsApi.list({
        page,
        limit: 10,
        status: statusFilter || undefined,
        archived: showArchived,
      });
      setContracts(response.data.data);
      setTotalPages(response.data.meta.totalPages);
      setTotal(response.data.meta.total);
    } catch (error) {
      console.error('Failed to fetch contracts:', error);
      toast.error('Failed to load contracts');
    } finally {
      setIsLoading(false);
    }
  };

  const handleArchive = async (id: number) => {
    try {
      await contractsApi.archive(id);
      toast.success('Contract archived');
      fetchContracts();
    } catch (error) {
      toast.error('Failed to archive contract');
    }
    setMenuOpen(null);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this contract?')) return;
    try {
      await contractsApi.delete(id);
      toast.success('Contract deleted');
      fetchContracts();
    } catch (error) {
      toast.error('Failed to delete contract');
    }
    setMenuOpen(null);
  };

  const filteredContracts = contracts.filter((c) =>
    c.jobNickName.toLowerCase().includes(search.toLowerCase()) ||
    c.owner?.user?.firstName?.toLowerCase().includes(search.toLowerCase()) ||
    c.owner?.user?.lastName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Contracts</h1>
          <p className="text-slate-400 mt-1">
            <span className="text-copper-400 font-semibold">{total}</span> contract{total !== 1 ? 's' : ''} total
          </p>
        </div>
        {isTrade && (
          <Link href="/contracts/new" className="btn-primary">
            <PlusIcon className="w-5 h-5" />
            New Contract
          </Link>
        )}
      </motion.div>

      {/* Filters */}
      <motion.div variants={itemVariants} className="card">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              type="text"
              placeholder="Search contracts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-12"
            />
          </div>
          <div className="flex gap-3">
            <div className="relative">
              <FunnelIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="input pl-11 w-auto min-w-[180px] appearance-none cursor-pointer"
              >
                {statusFilters.map((filter) => (
                  <option key={filter.value} value={filter.value}>
                    {filter.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={() => {
                setShowArchived(!showArchived);
                setPage(1);
              }}
              className={`btn ${showArchived ? 'btn-accent' : 'btn-secondary'}`}
            >
              <ArchiveBoxIcon className="w-5 h-5" />
              <span className="hidden sm:inline">Archived</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Contracts List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-copper-500 to-copper-600 animate-pulse" />
              <div className="absolute inset-0 w-10 h-10 rounded-xl bg-gradient-to-br from-copper-500 to-copper-600 animate-ping opacity-30" />
            </div>
            <p className="text-sm text-slate-500">Loading contracts...</p>
          </div>
        </div>
      ) : filteredContracts.length === 0 ? (
        <motion.div variants={itemVariants} className="card text-center py-20">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-surface-600/50 flex items-center justify-center">
            <DocumentTextIcon className="w-10 h-10 text-slate-500" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No contracts found</h3>
          <p className="text-slate-400 mb-8 max-w-md mx-auto">
            {search || statusFilter
              ? 'Try adjusting your search or filters to find what you\'re looking for'
              : isTrade
              ? 'Create your first contract to start managing your jobs professionally'
              : "You don't have any contracts yet"}
          </p>
          {isTrade && !search && !statusFilter && (
            <Link href="/contracts/new" className="btn-primary">
              <PlusIcon className="w-5 h-5" />
              Create Contract
            </Link>
          )}
        </motion.div>
      ) : (
        <motion.div variants={containerVariants} className="space-y-4">
          {filteredContracts.map((contract, i) => {
            const status = statusConfig[contract.status] || statusConfig.JOB_DRAFT;
            const otherParty = isTrade ? contract.owner?.user : contract.trade?.user;

            return (
              <motion.div
                key={contract.id}
                variants={itemVariants}
                className="card-hover relative group"
              >
                <Link href={`/contracts/${contract.uuid}`} className="block">
                  <div className="flex items-start gap-5">
                    {/* Icon */}
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-surface-600/80 to-surface-700/80 flex items-center justify-center flex-shrink-0 border border-surface-400/20 group-hover:border-copper-500/30 transition-colors">
                      <DocumentTextIcon className="w-7 h-7 text-slate-400 group-hover:text-copper-400 transition-colors" />
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-lg text-white group-hover:text-copper-400 transition-colors truncate">
                            {contract.jobNickName}
                          </h3>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5">
                            {otherParty && (
                              <span className="text-sm text-slate-400 flex items-center gap-1.5">
                                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-copper-500/30 to-teal-500/30 flex items-center justify-center text-[10px] text-white font-medium">
                                  {otherParty.firstName[0]}{otherParty.lastName[0]}
                                </div>
                                {otherParty.firstName} {otherParty.lastName}
                              </span>
                            )}
                            {contract.siteAddress?.addressPostcode && (
                              <span className="text-sm text-slate-500 flex items-center gap-1">
                                <MapPinIcon className="w-4 h-4" />
                                {contract.siteAddress.addressPostcode}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-4 flex-shrink-0">
                          <span className={`badge ${status.bg} ${status.text} border border-current/20`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                            {status.label}
                          </span>
                          <span className="text-xl font-bold text-white">
                            {currency(contract.totalCostInc || 0, { symbol: '£' }).format()}
                          </span>
                        </div>
                      </div>
                      
                      {/* Meta info */}
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-4 pt-4 border-t border-surface-400/10">
                        <span className="text-xs text-slate-500 flex items-center gap-1.5">
                          <CalendarIcon className="w-4 h-4" />
                          Created {format(new Date(contract.createdAt), 'MMM d, yyyy')}
                        </span>
                        {contract.startDate && (
                          <span className="text-xs text-slate-500">
                            Start: {format(new Date(contract.startDate), 'MMM d, yyyy')}
                          </span>
                        )}
                        {contract._count && contract._count.defects > 0 && (
                          <span className="text-xs text-amber-400 flex items-center gap-1.5 bg-amber-500/10 px-2 py-0.5 rounded-full">
                            <ExclamationTriangleIcon className="w-3.5 h-3.5" />
                            {contract._count.defects} defect{contract._count.defects !== 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>

                {/* Actions menu */}
                <div className="absolute top-5 right-5">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      setMenuOpen(menuOpen === contract.id ? null : contract.id);
                    }}
                    className="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-surface-600/50 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <EllipsisHorizontalIcon className="w-5 h-5" />
                  </button>
                  {menuOpen === contract.id && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      className="absolute right-0 top-full mt-2 w-52 py-2 bg-surface-700 border border-surface-400/30 rounded-xl shadow-elevated z-20 backdrop-blur-xl"
                    >
                      <Link
                        href={`/contracts/${contract.uuid}`}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-surface-600 hover:text-white transition-colors"
                      >
                        <EyeIcon className="w-4 h-4" />
                        View Details
                      </Link>
                      {contract.status === 'JOB_DRAFT' && isTrade && (
                        <Link
                          href={`/contracts/${contract.uuid}/edit`}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-surface-600 hover:text-white transition-colors"
                        >
                          <DocumentTextIcon className="w-4 h-4" />
                          Edit Contract
                        </Link>
                      )}
                      <button
                        onClick={() => handleArchive(contract.id)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-surface-600 hover:text-white transition-colors w-full"
                      >
                        <ArchiveBoxIcon className="w-4 h-4" />
                        Archive
                      </button>
                      {contract.status === 'JOB_DRAFT' && (
                        <>
                          <div className="my-2 border-t border-surface-400/20" />
                          <button
                            onClick={() => handleDelete(contract.id)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 w-full transition-colors"
                          >
                            <TrashIcon className="w-4 h-4" />
                            Delete
                          </button>
                        </>
                      )}
                    </motion.div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div variants={itemVariants} className="flex items-center justify-between pt-4">
          <p className="text-sm text-slate-400">
            Page <span className="text-copper-400 font-medium">{page}</span> of{' '}
            <span className="text-white font-medium">{totalPages}</span>
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              className="btn-secondary btn-sm"
            >
              <ChevronLeftIcon className="w-4 h-4" />
              Previous
            </button>
            <button
              onClick={() => setPage(page + 1)}
              disabled={page === totalPages}
              className="btn-secondary btn-sm"
            >
              Next
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
