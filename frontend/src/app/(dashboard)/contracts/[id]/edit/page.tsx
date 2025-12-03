'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import currency from 'currency.js';
import {
  UserIcon,
  MapPinIcon,
  DocumentTextIcon,
  CurrencyPoundIcon,
  CalendarIcon,
  ClockIcon,
  ShieldCheckIcon,
  PhotoIcon,
  CheckIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  PlusIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { contractsApi, connectionsApi } from '@/lib/api';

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
  ownerId?: number;
  owner?: any;
  ownerAddress?: any;
  tradeAddress?: any;
  siteAddress?: any;
  payments?: any[];
  warranties?: any[];
  workExclusions?: any[];
  accessSchedules?: any[];
  builderSteps?: any[];
}

interface Homeowner {
  id: number;
  uuid: string;
  contactName?: string;
  contactSurname?: string;
  contactEmail?: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
  addresses?: any[];
}

const steps = [
  { id: 'whoWhere', label: 'Who & Where', icon: UserIcon },
  { id: 'jobDetails', label: 'Job Details', icon: DocumentTextIcon },
  { id: 'payments', label: 'Payments', icon: CurrencyPoundIcon },
  { id: 'siteAccess', label: 'Schedule', icon: CalendarIcon },
  { id: 'documentsWarranties', label: 'Insurance', icon: ShieldCheckIcon },
];

export default function ContractEditPage() {
  const params = useParams();
  const router = useRouter();
  const [contract, setContract] = useState<Contract | null>(null);
  const [homeowners, setHomeowners] = useState<Homeowner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  const { register, handleSubmit, watch, setValue, reset } = useForm();

  useEffect(() => {
    fetchContract();
    fetchHomeowners();
  }, [params.id]);

  const fetchContract = async () => {
    try {
      const response = await contractsApi.get(params.id as string);
      setContract(response.data);
      
      // Pre-fill form
      const c = response.data;
      reset({
        jobNickName: c.jobNickName,
        worksDescription: c.worksDescription,
        startDate: c.startDate?.split('T')[0],
        durationInterval: c.durationInterval,
        durationPeriod: c.durationPeriod || 'weeks',
        paymentType: c.paymentType || '2',
        totalCostInc: c.totalCostInc,
        tradeInsurances: c.tradeInsurancesArray || {},
        clientInsurances: c.clientInsurancesArray || {},
      });

      // Set current step based on completion
      const builderSteps = c.builderSteps || [];
      const incompleteIndex = steps.findIndex(s => {
        const step = builderSteps.find((bs: any) => bs.code === s.id);
        return !step || step.status !== 'complete';
      });
      if (incompleteIndex > 0) setCurrentStep(incompleteIndex);
    } catch (error) {
      console.error('Failed to fetch contract:', error);
      toast.error('Failed to load contract');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchHomeowners = async () => {
    try {
      const response = await connectionsApi.searchHomeowners(searchQuery);
      setHomeowners(response.data);
    } catch (error) {
      console.error('Failed to fetch homeowners:', error);
    }
  };

  const saveStep = async (data: any) => {
    if (!contract) return;
    setIsSaving(true);

    try {
      const stepId = steps[currentStep].id;

      switch (stepId) {
        case 'whoWhere':
          if (data.ownerId) {
            await contractsApi.setOwner(contract.id, { ownerId: parseInt(data.ownerId) });
          }
          if (data.siteAddress) {
            await contractsApi.updateAddresses(contract.id, {
              siteAddress: data.siteAddress,
              ownerAddress: data.ownerAddress,
              tradeAddress: data.tradeAddress,
            });
          }
          break;

        case 'jobDetails':
          await contractsApi.updateDetails(contract.id, {
            worksDescription: data.worksDescription,
            workExclusions: data.workExclusions,
          });
          break;

        case 'payments':
          await contractsApi.updatePayments(contract.id, {
            paymentType: data.paymentType,
            totalCostInc: data.totalCostInc,
            totalCostExc: data.totalCostExc || data.totalCostInc,
            totalTaxContent: data.totalTaxContent || 0,
            payments: data.payments,
          });
          break;

        case 'siteAccess':
          await contractsApi.updatePeriod(contract.id, {
            startDate: data.startDate,
            durationInterval: data.durationInterval,
            durationPeriod: data.durationPeriod,
            datesAreProvisional: data.datesAreProvisional,
          });
          await contractsApi.updateAccess(contract.id, {
            accessSchedules: data.accessSchedules,
          });
          break;

        case 'documentsWarranties':
          await contractsApi.updateInsurances(contract.id, {
            tradeInsurancesArray: data.tradeInsurances,
            clientInsurancesArray: data.clientInsurances,
          });
          break;
      }

      // Mark step complete
      await contractsApi.updateStep(contract.id, stepId, 'complete');

      toast.success('Saved!');
      fetchContract();

      // Move to next step
      if (currentStep < steps.length - 1) {
        setCurrentStep(currentStep + 1);
      }
    } catch (error) {
      console.error('Failed to save:', error);
      toast.error('Failed to save changes');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmitContract = async () => {
    if (!contract) return;
    setIsSaving(true);
    try {
      await contractsApi.submit(contract.id);
      toast.success('Contract sent to customer!');
      router.push(`/contracts/${contract.uuid}`);
    } catch (error) {
      toast.error('Failed to submit contract');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!contract) return null;

  const currentStepData = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => router.push(`/contracts/${contract.uuid}`)}
          className="flex items-center gap-2 text-slate-400 hover:text-white mb-4"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Contract
        </button>
        <h1 className="text-2xl font-bold text-white">{contract.jobNickName}</h1>
        <p className="text-slate-400 mt-1">Complete each section to build your contract</p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2">
        {steps.map((step, i) => {
          const isComplete = contract.builderSteps?.find(
            (bs: any) => bs.code === step.id && bs.status === 'complete'
          );
          const isCurrent = i === currentStep;

          return (
            <button
              key={step.id}
              onClick={() => setCurrentStep(i)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                isCurrent
                  ? 'bg-brand-500/10 text-brand-400'
                  : isComplete
                  ? 'text-emerald-400'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {isComplete ? (
                <CheckIcon className="w-5 h-5" />
              ) : (
                <step.icon className="w-5 h-5" />
              )}
              <span className="hidden sm:inline">{step.label}</span>
            </button>
          );
        })}
      </div>

      {/* Step Content */}
      <motion.div
        key={currentStep}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="card"
      >
        <form onSubmit={handleSubmit(saveStep)}>
          {/* Step: Who & Where */}
          {currentStepData.id === 'whoWhere' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white mb-4">Customer</h2>
                <div className="space-y-4">
                  <div>
                    <label className="label">Select Customer</label>
                    <select
                      className="input"
                      {...register('ownerId')}
                      defaultValue={contract.owner?.id}
                    >
                      <option value="">Select a customer...</option>
                      {homeowners.map((hw) => (
                        <option key={hw.id} value={hw.id}>
                          {hw.user.firstName} {hw.user.lastName} ({hw.user.email})
                        </option>
                      ))}
                    </select>
                    <p className="text-sm text-slate-500 mt-2">
                      Or invite a new customer from the Connections page
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-white mb-4">Site Address</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Address Line 1</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="123 Main Street"
                      {...register('siteAddress.addressLine1')}
                      defaultValue={contract.siteAddress?.addressLine1}
                    />
                  </div>
                  <div>
                    <label className="label">Address Line 2</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="Flat 2"
                      {...register('siteAddress.addressLine2')}
                      defaultValue={contract.siteAddress?.addressLine2}
                    />
                  </div>
                  <div>
                    <label className="label">Town/City</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="London"
                      {...register('siteAddress.addressTown')}
                      defaultValue={contract.siteAddress?.addressTown}
                    />
                  </div>
                  <div>
                    <label className="label">Postcode</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="SW1A 1AA"
                      {...register('siteAddress.addressPostcode')}
                      defaultValue={contract.siteAddress?.addressPostcode}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step: Job Details */}
          {currentStepData.id === 'jobDetails' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white mb-4">Work Description</h2>
                <textarea
                  rows={8}
                  className="input resize-none"
                  placeholder="Describe the work to be carried out..."
                  {...register('worksDescription')}
                  defaultValue={contract.worksDescription}
                />
                <p className="text-sm text-slate-500 mt-2">
                  Be as detailed as possible about the scope of work
                </p>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-white mb-4">Exclusions</h2>
                <p className="text-sm text-slate-400 mb-4">
                  What is NOT included in this contract?
                </p>
                <textarea
                  rows={4}
                  className="input resize-none"
                  placeholder="List any work that is explicitly excluded..."
                  {...register('workExclusions')}
                />
              </div>
            </div>
          )}

          {/* Step: Payments */}
          {currentStepData.id === 'payments' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white mb-4">Total Contract Value</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Total (inc. VAT)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">£</span>
                      <input
                        type="number"
                        step="0.01"
                        className="input pl-8"
                        placeholder="0.00"
                        {...register('totalCostInc')}
                        defaultValue={contract.totalCostInc}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-white mb-4">Payment Terms</h2>
                <div className="space-y-3">
                  {[
                    { value: '1', label: 'Full Payment in Advance' },
                    { value: '2', label: 'Upon Completion' },
                    { value: '3', label: 'Milestone Payments' },
                  ].map((option) => (
                    <label key={option.value} className="flex items-center gap-3 p-4 rounded-lg bg-slate-800/30 border border-slate-700/30 cursor-pointer hover:bg-slate-800/50">
                      <input
                        type="radio"
                        value={option.value}
                        className="w-4 h-4 text-brand-500 border-slate-600 bg-slate-800 focus:ring-brand-500"
                        {...register('paymentType')}
                        defaultChecked={contract.paymentType === option.value}
                      />
                      <span className="text-white">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step: Schedule */}
          {currentStepData.id === 'siteAccess' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white mb-4">Contract Dates</h2>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="label">Start Date</label>
                    <input
                      type="date"
                      className="input"
                      {...register('startDate')}
                      defaultValue={contract.startDate?.split('T')[0]}
                    />
                  </div>
                  <div>
                    <label className="label">Duration</label>
                    <input
                      type="number"
                      min="1"
                      className="input"
                      placeholder="4"
                      {...register('durationInterval')}
                      defaultValue={contract.durationInterval}
                    />
                  </div>
                  <div>
                    <label className="label">Period</label>
                    <select
                      className="input"
                      {...register('durationPeriod')}
                      defaultValue={contract.durationPeriod || 'weeks'}
                    >
                      <option value="days">Days</option>
                      <option value="weeks">Weeks</option>
                      <option value="months">Months</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-brand-500 focus:ring-brand-500"
                    {...register('datesAreProvisional')}
                  />
                  <span className="text-slate-300">Dates are provisional and subject to confirmation</span>
                </label>
              </div>
            </div>
          )}

          {/* Step: Insurance */}
          {currentStepData.id === 'documentsWarranties' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white mb-4">Trade Insurance</h2>
                <p className="text-sm text-slate-400 mb-4">
                  Select the insurance policies you hold
                </p>
                <div className="space-y-3">
                  {[
                    { id: 'professionalIndemnity', label: 'Professional Indemnity Insurance' },
                    { id: 'publicLiability', label: 'Public Liability Insurance' },
                    { id: 'allRisksCover', label: 'All Risks Cover for the Works' },
                  ].map((insurance) => (
                    <label key={insurance.id} className="flex items-center gap-3 p-4 rounded-lg bg-slate-800/30 border border-slate-700/30 cursor-pointer hover:bg-slate-800/50">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-brand-500 focus:ring-brand-500"
                        {...register(`tradeInsurances.${insurance.id}`)}
                      />
                      <span className="text-white">{insurance.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-white mb-4">Client Insurance Requirements</h2>
                <p className="text-sm text-slate-400 mb-4">
                  Select what insurance the client should maintain
                </p>
                <div className="space-y-3">
                  {[
                    { id: 'insuranceOfExistingStructure', label: 'Insurance of the Existing Structure' },
                    { id: 'allRisksCover', label: 'All Risks Cover for the Works' },
                  ].map((insurance) => (
                    <label key={insurance.id} className="flex items-center gap-3 p-4 rounded-lg bg-slate-800/30 border border-slate-700/30 cursor-pointer hover:bg-slate-800/50">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-brand-500 focus:ring-brand-500"
                        {...register(`clientInsurances.${insurance.id}`)}
                      />
                      <span className="text-white">{insurance.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
              className="btn-secondary"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              Previous
            </button>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={isSaving}
                className="btn-secondary"
              >
                {isSaving ? 'Saving...' : 'Save'}
              </button>

              {isLastStep ? (
                <button
                  type="button"
                  onClick={handleSubmitContract}
                  disabled={isSaving}
                  className="btn-primary"
                >
                  Submit to Customer
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSaving}
                  className="btn-primary"
                >
                  Save & Continue
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

