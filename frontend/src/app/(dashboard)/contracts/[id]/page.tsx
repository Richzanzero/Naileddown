'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import currency from 'currency.js';
import {
  DocumentTextIcon,
  MapPinIcon,
  CalendarIcon,
  CurrencyPoundIcon,
  UserIcon,
  PencilSquareIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  ArrowLeftIcon,
  PaperAirplaneIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import { useAuthStore } from '@/lib/store';
import { contractsApi } from '@/lib/api';

interface Contract {
  id: number;
  uuid: string;
  jobNickName: string;
  status: string;
  contractType: string;
  worksDescription?: string;
  workDescriptionArray?: any[];
  startDate?: string;
  completionDate?: string;
  durationInterval?: number;
  durationPeriod?: string;
  totalCostInc: string;
  totalCostExc: string;
  totalTaxContent: string;
  paymentType?: string;
  tradeInsurancesArray?: any;
  clientInsurancesArray?: any;
  ownerSignedOn?: string;
  tradeSignedOn?: string;
  contractSignedOn?: string;
  createdAt: string;
  owner?: {
    id: number;
    user: {
      firstName: string;
      lastName: string;
      email: string;
      phoneNo?: string;
    };
  };
  trade?: {
    id: number;
    companyName?: string;
    tradeName?: string;
    user: {
      firstName: string;
      lastName: string;
      email: string;
      phoneNo?: string;
    };
  };
  ownerAddress?: any;
  tradeAddress?: any;
  siteAddress?: any;
  payments?: any[];
  warranties?: any[];
  workExclusions?: any[];
  accessSchedules?: any[];
  defects?: any[];
  changeRequests?: any[];
  builderSteps?: any[];
}

const statusConfig: Record<string, { bg: string; text: string; label: string; description: string }> = {
  JOB_DRAFT: { bg: 'bg-slate-500/20', text: 'text-slate-400', label: 'Draft', description: 'Contract is being prepared' },
  JOB_FOR_ACCEPTANCE: { bg: 'bg-amber-500/20', text: 'text-amber-400', label: 'Pending Review', description: 'Awaiting customer review' },
  JOB_ACCEPTED: { bg: 'bg-blue-500/20', text: 'text-blue-400', label: 'Accepted', description: 'Customer has accepted the contract' },
  JOB_REJECTED: { bg: 'bg-red-500/20', text: 'text-red-400', label: 'Rejected', description: 'Contract was rejected' },
  CONTRACT_CLIENT_SIGNED: { bg: 'bg-blue-500/20', text: 'text-blue-400', label: 'Client Signed', description: 'Awaiting trade signature' },
  CONTRACT_BOTH_SIGNED: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', label: 'Live', description: 'Contract is active' },
  CONTRACT_TRADE_MARKED_COMPLETE: { bg: 'bg-teal-500/20', text: 'text-teal-400', label: 'Pending Confirmation', description: 'Awaiting completion confirmation' },
  JOB_COMPLETE: { bg: 'bg-green-500/20', text: 'text-green-400', label: 'Complete', description: 'Work has been completed' },
  CONTRACT_CANCEL: { bg: 'bg-red-500/20', text: 'text-red-400', label: 'Cancelled', description: 'Contract was cancelled' },
  CONTRACT_TERMINATED: { bg: 'bg-red-500/20', text: 'text-red-400', label: 'Terminated', description: 'Contract was terminated' },
};

export default function ContractDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const [contract, setContract] = useState<Contract | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isTrade = user?.roles?.includes('ROLE_TRADE');
  const isOwner = !isTrade;

  useEffect(() => {
    fetchContract();
  }, [params.id]);

  const fetchContract = async () => {
    try {
      const response = await contractsApi.get(params.id as string);
      setContract(response.data);
    } catch (error) {
      console.error('Failed to fetch contract:', error);
      toast.error('Failed to load contract');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!contract) return;
    setIsSubmitting(true);
    try {
      await contractsApi.submit(contract.id);
      toast.success('Contract sent to customer!');
      fetchContract();
    } catch (error) {
      toast.error('Failed to submit contract');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleComplete = async () => {
    if (!contract) return;
    setIsSubmitting(true);
    try {
      await contractsApi.complete(contract.id);
      toast.success('Contract marked as complete');
      fetchContract();
    } catch (error) {
      toast.error('Failed to complete contract');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmComplete = async () => {
    if (!contract) return;
    setIsSubmitting(true);
    try {
      await contractsApi.confirmComplete(contract.id);
      toast.success('Completion confirmed!');
      fetchContract();
    } catch (error) {
      toast.error('Failed to confirm completion');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="text-center py-16">
        <ExclamationTriangleIcon className="w-16 h-16 text-slate-600 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-white mb-2">Contract Not Found</h2>
        <p className="text-slate-400 mb-6">This contract doesn&apos;t exist or you don&apos;t have access.</p>
        <Link href="/contracts" className="btn-primary">
          Back to Contracts
        </Link>
      </div>
    );
  }

  const status = statusConfig[contract.status] || statusConfig.JOB_DRAFT;
  const otherParty = isTrade ? contract.owner?.user : contract.trade?.user;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div>
          <Link
            href="/contracts"
            className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-4"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Back to Contracts
          </Link>
          <h1 className="text-2xl font-bold text-white">{contract.jobNickName}</h1>
          <div className="flex items-center gap-3 mt-2">
            <span className={`badge ${status.bg} ${status.text}`}>{status.label}</span>
            <span className="text-slate-400">{status.description}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {contract.status === 'JOB_DRAFT' && isTrade && (
            <>
              <Link href={`/contracts/${contract.uuid}/edit`} className="btn-secondary">
                <PencilSquareIcon className="w-5 h-5" />
                Edit
              </Link>
              <button onClick={handleSubmit} disabled={isSubmitting} className="btn-primary">
                <PaperAirplaneIcon className="w-5 h-5" />
                Send to Customer
              </button>
            </>
          )}
          {contract.status === 'CONTRACT_BOTH_SIGNED' && isTrade && (
            <button onClick={handleComplete} disabled={isSubmitting} className="btn-primary">
              <CheckCircleIcon className="w-5 h-5" />
              Mark Complete
            </button>
          )}
          {contract.status === 'CONTRACT_TRADE_MARKED_COMPLETE' && isOwner && (
            <button onClick={handleConfirmComplete} disabled={isSubmitting} className="btn-primary">
              <CheckCircleIcon className="w-5 h-5" />
              Confirm Completion
            </button>
          )}
          {['JOB_FOR_ACCEPTANCE', 'CONTRACT_CLIENT_SIGNED'].includes(contract.status) && (
            <Link href={`/contracts/${contract.uuid}/sign`} className="btn-primary">
              <PencilSquareIcon className="w-5 h-5" />
              {isOwner ? 'Review & Sign' : 'Sign Contract'}
            </Link>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Parties */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <h2 className="text-lg font-semibold text-white mb-4">Contract Parties</h2>
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-slate-400 mb-2">Trade / Contractor</p>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-500/20 flex items-center justify-center">
                    <UserIcon className="w-5 h-5 text-brand-400" />
                  </div>
                  <div>
                    <p className="font-medium text-white">
                      {contract.trade?.companyName || `${contract.trade?.user?.firstName} ${contract.trade?.user?.lastName}`}
                    </p>
                    <p className="text-sm text-slate-400">{contract.trade?.user?.email}</p>
                    {contract.trade?.user?.phoneNo && (
                      <p className="text-sm text-slate-400">{contract.trade?.user?.phoneNo}</p>
                    )}
                  </div>
                </div>
              </div>
              <div>
                <p className="text-sm text-slate-400 mb-2">Customer / Homeowner</p>
                {contract.owner ? (
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                      <UserIcon className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="font-medium text-white">
                        {contract.owner.user?.firstName} {contract.owner.user?.lastName}
                      </p>
                      <p className="text-sm text-slate-400">{contract.owner.user?.email}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-500 italic">No customer assigned yet</p>
                )}
              </div>
            </div>
          </motion.div>

          {/* Work Scope */}
          {contract.worksDescription && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="card"
            >
              <h2 className="text-lg font-semibold text-white mb-4">Work Scope</h2>
              <div className="prose prose-invert prose-sm max-w-none">
                <p className="text-slate-300 whitespace-pre-wrap">{contract.worksDescription}</p>
              </div>
              {contract.workExclusions && contract.workExclusions.length > 0 && (
                <div className="mt-6 pt-6 border-t border-slate-800">
                  <p className="text-sm font-medium text-slate-400 mb-3">Exclusions</p>
                  <ul className="space-y-2">
                    {contract.workExclusions.map((ex: any, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-slate-400 text-sm">
                        <XCircleIcon className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                        {ex.description}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}

          {/* Payments */}
          {contract.payments && contract.payments.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="card"
            >
              <h2 className="text-lg font-semibold text-white mb-4">Payment Schedule</h2>
              <div className="space-y-3">
                {contract.payments.map((payment: any, i: number) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-4 rounded-lg bg-slate-800/30 border border-slate-700/30"
                  >
                    <div>
                      <p className="font-medium text-white">{payment.description || `Payment ${i + 1}`}</p>
                      {payment.dateDue && (
                        <p className="text-sm text-slate-400">
                          Due: {format(new Date(payment.dateDue), 'MMM d, yyyy')}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-white">
                        {currency(payment.costInc, { symbol: '£' }).format()}
                      </p>
                      {payment.isPaid && (
                        <span className="badge badge-green">Paid</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Defects */}
          {contract.defects && contract.defects.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">Defects</h2>
                <Link
                  href={`/contracts/${contract.uuid}/defects`}
                  className="text-sm text-brand-400 hover:text-brand-300"
                >
                  View all
                </Link>
              </div>
              <p className="text-slate-400">
                {contract.defects.length} defect{contract.defects.length !== 1 ? 's' : ''} reported
              </p>
            </motion.div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Summary Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <h3 className="font-semibold text-white mb-4">Contract Summary</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Total Value</span>
                <span className="text-xl font-bold text-white">
                  {currency(contract.totalCostInc, { symbol: '£' }).format()}
                </span>
              </div>
              {parseFloat(contract.totalTaxContent) > 0 && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Inc. VAT</span>
                  <span className="text-slate-400">
                    {currency(contract.totalTaxContent, { symbol: '£' }).format()}
                  </span>
                </div>
              )}
            </div>
          </motion.div>

          {/* Dates */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card"
          >
            <h3 className="font-semibold text-white mb-4">Schedule</h3>
            <div className="space-y-3">
              {contract.startDate && (
                <div className="flex items-center gap-3">
                  <CalendarIcon className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-400">Start Date</p>
                    <p className="text-white">{format(new Date(contract.startDate), 'MMM d, yyyy')}</p>
                  </div>
                </div>
              )}
              {contract.completionDate && (
                <div className="flex items-center gap-3">
                  <ClockIcon className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-400">Completion Date</p>
                    <p className="text-white">{format(new Date(contract.completionDate), 'MMM d, yyyy')}</p>
                  </div>
                </div>
              )}
              {contract.durationInterval && (
                <div className="flex items-center gap-3">
                  <ClockIcon className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-400">Duration</p>
                    <p className="text-white">
                      {contract.durationInterval} {contract.durationPeriod}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* Site Address */}
          {contract.siteAddress && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="card"
            >
              <h3 className="font-semibold text-white mb-4">Site Address</h3>
              <div className="flex items-start gap-3">
                <MapPinIcon className="w-5 h-5 text-slate-400 mt-0.5" />
                <div className="text-slate-300 text-sm">
                  {contract.siteAddress.addressLine1 && <p>{contract.siteAddress.addressLine1}</p>}
                  {contract.siteAddress.addressLine2 && <p>{contract.siteAddress.addressLine2}</p>}
                  {contract.siteAddress.addressTown && <p>{contract.siteAddress.addressTown}</p>}
                  {contract.siteAddress.addressPostcode && <p>{contract.siteAddress.addressPostcode}</p>}
                </div>
              </div>
            </motion.div>
          )}

          {/* Signatures */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card"
          >
            <h3 className="font-semibold text-white mb-4">Signatures</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Customer</span>
                {contract.ownerSignedOn ? (
                  <span className="flex items-center gap-1 text-emerald-400">
                    <CheckCircleIcon className="w-4 h-4" />
                    Signed
                  </span>
                ) : (
                  <span className="text-slate-500">Pending</span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Trade</span>
                {contract.tradeSignedOn ? (
                  <span className="flex items-center gap-1 text-emerald-400">
                    <CheckCircleIcon className="w-4 h-4" />
                    Signed
                  </span>
                ) : (
                  <span className="text-slate-500">Pending</span>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

