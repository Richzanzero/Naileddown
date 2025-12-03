'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import {
  DocumentTextIcon,
  PlusIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  EllipsisHorizontalIcon,
  ArchiveBoxIcon,
  TrashIcon,
  EyeIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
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

const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
  JOB_DRAFT: { bg: 'bg-slate-500/20', text: 'text-slate-400', label: 'Draft' },
  JOB_FOR_ACCEPTANCE: { bg: 'bg-amber-500/20', text: 'text-amber-400', label: 'Pending Review' },
  JOB_ACCEPTED: { bg: 'bg-blue-500/20', text: 'text-blue-400', label: 'Accepted' },
  JOB_REJECTED: { bg: 'bg-red-500/20', text: 'text-red-400', label: 'Rejected' },
  CONTRACT_CLIENT_SIGNED: { bg: 'bg-blue-500/20', text: 'text-blue-400', label: 'Client Signed' },
  CONTRACT_TRADE_SIGNED: { bg: 'bg-blue-500/20', text: 'text-blue-400', label: 'Trade Signed' },
  CONTRACT_BOTH_SIGNED: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', label: 'Live' },
  CONTRACT_TRADE_MARKED_COMPLETE: { bg: 'bg-teal-500/20', text: 'text-teal-400', label: 'Pending Confirmation' },
  JOB_COMPLETE: { bg: 'bg-green-500/20', text: 'text-green-400', label: 'Complete' },
  JOB_COMPLETE_POST_DEFECTS: { bg: 'bg-green-500/20', text: 'text-green-400', label: 'Complete' },
  CONTRACT_TERMINATION_NOTICE: { bg: 'bg-orange-500/20', text: 'text-orange-400', label: 'Termination Notice' },
  CONTRACT_TERMINATED: { bg: 'bg-red-500/20', text: 'text-red-400', label: 'Terminated' },
  CONTRACT_CANCEL: { bg: 'bg-red-500/20', text: 'text-red-400', label: 'Cancelled' },
  CONTRACT_OVERRUN: { bg: 'bg-orange-500/20', text: 'text-orange-400', label: 'Overrun' },
  JOB_ARCHIVED: { bg: 'bg-slate-500/20', text: 'text-slate-400', label: 'Archived' },
};

const statusFilters = [
  { value: '', label: 'All Contracts' },
  { value: 'JOB_DRAFT', label: 'Drafts' },
  { value: 'JOB_FOR_ACCEPTANCE', label: 'Pending Review' },
  { value: 'CONTRACT_BOTH_SIGNED', label: 'Live' },
  { value: 'JOB_COMPLETE', label: 'Complete' },
];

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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Contracts</h1>
          <p className="text-slate-400 mt-1">
            {total} contract{total !== 1 ? 's' : ''} total
          </p>
        </div>
        {isTrade && (
          <Link href="/contracts/new" className="btn-primary">
            <PlusIcon className="w-5 h-5" />
            New Contract
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              type="text"
              placeholder="Search contracts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-10"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="input w-auto min-w-[160px]"
            >
              {statusFilters.map((filter) => (
                <option key={filter.value} value={filter.value}>
                  {filter.label}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                setShowArchived(!showArchived);
                setPage(1);
              }}
              className={`btn ${showArchived ? 'btn-primary' : 'btn-secondary'}`}
            >
              <ArchiveBoxIcon className="w-5 h-5" />
              <span className="hidden sm:inline">Archived</span>
            </button>
          </div>
        </div>
      </div>

      {/* Contracts List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
        </div>
      ) : filteredContracts.length === 0 ? (
        <div className="card text-center py-16">
          <DocumentTextIcon className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No contracts found</h3>
          <p className="text-slate-400 mb-6">
            {search || statusFilter
              ? 'Try adjusting your search or filters'
              : isTrade
              ? 'Create your first contract to get started'
              : "You don't have any contracts yet"}
          </p>
          {isTrade && !search && !statusFilter && (
            <Link href="/contracts/new" className="btn-primary">
              <PlusIcon className="w-5 h-5" />
              Create Contract
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredContracts.map((contract, i) => {
            const status = statusConfig[contract.status] || statusConfig.JOB_DRAFT;
            const otherParty = isTrade ? contract.owner?.user : contract.trade?.user;

            return (
              <motion.div
                key={contract.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="card-hover relative group"
              >
                <Link href={`/contracts/${contract.uuid}`} className="block">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center flex-shrink-0">
                      <DocumentTextIcon className="w-6 h-6 text-slate-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold text-white group-hover:text-brand-400 transition-colors">
                            {contract.jobNickName}
                          </h3>
                          <div className="flex items-center gap-3 mt-1">
                            {otherParty && (
                              <span className="text-sm text-slate-400">
                                {otherParty.firstName} {otherParty.lastName}
                              </span>
                            )}
                            {contract.siteAddress?.addressPostcode && (
                              <span className="text-sm text-slate-500">
                                • {contract.siteAddress.addressPostcode}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`badge ${status.bg} ${status.text}`}>
                            {status.label}
                          </span>
                          <span className="text-lg font-semibold text-white">
                            {currency(contract.totalCostInc || 0, { symbol: '£' }).format()}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
                        <span>Created {format(new Date(contract.createdAt), 'MMM d, yyyy')}</span>
                        {contract.startDate && (
                          <span>Start: {format(new Date(contract.startDate), 'MMM d, yyyy')}</span>
                        )}
                        {contract._count && contract._count.defects > 0 && (
                          <span className="text-amber-400">
                            {contract._count.defects} defect{contract._count.defects !== 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>

                {/* Actions menu */}
                <div className="absolute top-4 right-4">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      setMenuOpen(menuOpen === contract.id ? null : contract.id);
                    }}
                    className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <EllipsisHorizontalIcon className="w-5 h-5" />
                  </button>
                  {menuOpen === contract.id && (
                    <div className="absolute right-0 top-full mt-1 w-48 py-2 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-10">
                      <Link
                        href={`/contracts/${contract.uuid}`}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 hover:text-white"
                      >
                        <EyeIcon className="w-4 h-4" />
                        View Details
                      </Link>
                      {contract.status === 'JOB_DRAFT' && isTrade && (
                        <Link
                          href={`/contracts/${contract.uuid}/edit`}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 hover:text-white"
                        >
                          <DocumentTextIcon className="w-4 h-4" />
                          Edit Contract
                        </Link>
                      )}
                      <button
                        onClick={() => handleArchive(contract.id)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 hover:text-white w-full"
                      >
                        <ArchiveBoxIcon className="w-4 h-4" />
                        Archive
                      </button>
                      {contract.status === 'JOB_DRAFT' && (
                        <button
                          onClick={() => handleDelete(contract.id)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 w-full"
                        >
                          <TrashIcon className="w-4 h-4" />
                          Delete
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4">
          <p className="text-sm text-slate-400">
            Page {page} of {totalPages}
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
        </div>
      )}
    </div>
  );
}

