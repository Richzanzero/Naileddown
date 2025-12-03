'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import {
  DocumentTextIcon,
  ArrowRightIcon,
  MapPinIcon,
  UserIcon,
} from '@heroicons/react/24/outline';
import { contractsApi } from '@/lib/api';

interface NewContractForm {
  jobNickName: string;
  contractType: string;
}

export default function NewContractPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NewContractForm>({
    defaultValues: {
      jobNickName: '',
      contractType: 'ENGLAND_WALES_DOMESTIC',
    },
  });

  const onSubmit = async (data: NewContractForm) => {
    setIsLoading(true);
    try {
      const response = await contractsApi.create(data);
      toast.success('Contract created! Let\'s add the details.');
      router.push(`/contracts/${response.data.uuid}/edit`);
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to create contract');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-brand-500/10 flex items-center justify-center mx-auto mb-4">
            <DocumentTextIcon className="w-8 h-8 text-brand-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Create New Contract</h1>
          <p className="text-slate-400">
            Start by giving your contract a name and selecting the contract type
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="card space-y-6">
          <div>
            <label htmlFor="jobNickName" className="label">
              Contract Name
            </label>
            <input
              id="jobNickName"
              type="text"
              className={`input ${errors.jobNickName ? 'input-error' : ''}`}
              placeholder="e.g., Kitchen Renovation - Smith Family"
              {...register('jobNickName', {
                required: 'Please give your contract a name',
                minLength: {
                  value: 3,
                  message: 'Name must be at least 3 characters',
                },
              })}
            />
            {errors.jobNickName && (
              <p className="mt-1.5 text-sm text-red-400">{errors.jobNickName.message}</p>
            )}
            <p className="mt-2 text-sm text-slate-500">
              A friendly name to help you identify this contract
            </p>
          </div>

          <div>
            <label className="label">Contract Type</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="cursor-pointer">
                <input
                  type="radio"
                  value="ENGLAND_WALES_DOMESTIC"
                  className="sr-only peer"
                  {...register('contractType')}
                  defaultChecked
                />
                <div className="p-4 rounded-xl border-2 border-slate-700 bg-slate-800/50 peer-checked:border-brand-500 peer-checked:bg-brand-500/10 transition-all">
                  <div className="flex items-center gap-3">
                    <MapPinIcon className="w-5 h-5 text-slate-400" />
                    <div>
                      <p className="font-medium text-white">England & Wales</p>
                      <p className="text-sm text-slate-500">Domestic contract</p>
                    </div>
                  </div>
                </div>
              </label>
              <label className="cursor-pointer">
                <input
                  type="radio"
                  value="SCOTLAND_DOMESTIC"
                  className="sr-only peer"
                  {...register('contractType')}
                />
                <div className="p-4 rounded-xl border-2 border-slate-700 bg-slate-800/50 peer-checked:border-brand-500 peer-checked:bg-brand-500/10 transition-all">
                  <div className="flex items-center gap-3">
                    <MapPinIcon className="w-5 h-5 text-slate-400" />
                    <div>
                      <p className="font-medium text-white">Scotland</p>
                      <p className="text-sm text-slate-500">Domestic contract</p>
                    </div>
                  </div>
                </div>
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800">
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Continue to Contract Builder
                  <ArrowRightIcon className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Info cards */}
        <div className="grid sm:grid-cols-2 gap-4 mt-8">
          <div className="card p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                <UserIcon className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="font-medium text-white">Add Customer</p>
                <p className="text-sm text-slate-400 mt-1">
                  You&apos;ll be able to add your customer&apos;s details in the next step
                </p>
              </div>
            </div>
          </div>
          <div className="card p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                <DocumentTextIcon className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="font-medium text-white">Step-by-step</p>
                <p className="text-sm text-slate-400 mt-1">
                  Our wizard guides you through every section of the contract
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

