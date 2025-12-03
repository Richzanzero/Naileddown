'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from '@heroicons/react/24/outline';
import { contractsApi, connectionsApi } from '@/lib/api';

interface Contract {
  id: number;
  uuid: string;
  jobNickName: string;
  status: string;
  worksDescription?: string;
  startDate?: string;
  durationInterval?: number;
  durationPeriod?: string;
  totalCostInc: string;
  paymentType?: string;
  tradeInsurancesArray?: any;
  clientInsurancesArray?: any;
  owner?: any;
  siteAddress?: any;
  builderSteps?: any[];
}

interface Homeowner {
  id: number;
  user: { firstName: string; lastName: string; email: string };
}

const steps = [
  { id: 'whoWhere', label: 'Customer' },
  { id: 'jobDetails', label: 'Work' },
  { id: 'payments', label: 'Payment' },
  { id: 'siteAccess', label: 'Schedule' },
  { id: 'documentsWarranties', label: 'Insurance' },
];

export default function ContractEditPage() {
  const params = useParams();
  const router = useRouter();
  const [contract, setContract] = useState<Contract | null>(null);
  const [homeowners, setHomeowners] = useState<Homeowner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    fetchContract();
    fetchHomeowners();
  }, [params.id]);

  const fetchContract = async () => {
    try {
      const response = await contractsApi.get(params.id as string);
      setContract(response.data);
      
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

      const builderSteps = c.builderSteps || [];
      const incompleteIndex = steps.findIndex(s => {
        const step = builderSteps.find((bs: any) => bs.code === s.id);
        return !step || step.status !== 'complete';
      });
      if (incompleteIndex > 0) setCurrentStep(incompleteIndex);
    } catch (error) {
      toast.error('Failed to load contract');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchHomeowners = async () => {
    try {
      const response = await connectionsApi.searchHomeowners('');
      setHomeowners(response.data);
    } catch (error) {
      console.error('Failed to fetch homeowners');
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
            await contractsApi.updateAddresses(contract.id, { siteAddress: data.siteAddress });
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
          });
          break;
        case 'siteAccess':
          await contractsApi.updatePeriod(contract.id, {
            startDate: data.startDate,
            durationInterval: data.durationInterval,
            durationPeriod: data.durationPeriod,
            datesAreProvisional: data.datesAreProvisional,
          });
          break;
        case 'documentsWarranties':
          await contractsApi.updateInsurances(contract.id, {
            tradeInsurancesArray: data.tradeInsurances,
            clientInsurancesArray: data.clientInsurances,
          });
          break;
      }

      await contractsApi.updateStep(contract.id, stepId, 'complete');
      toast.success('Saved');
      fetchContract();

      if (currentStep < steps.length - 1) {
        setCurrentStep(currentStep + 1);
      }
    } catch (error) {
      toast.error('Failed to save');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmitContract = async () => {
    if (!contract) return;
    setIsSaving(true);
    try {
      await contractsApi.submit(contract.id);
      toast.success('Contract sent!');
      router.push(`/contracts/${contract.uuid}`);
    } catch (error) {
      toast.error('Failed to submit');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <p className="text-stone-500">Loading...</p>
      </div>
    );
  }

  if (!contract) return null;

  const currentStepData = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;

  return (
    <div className="max-w-xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => router.push(`/contracts/${contract.uuid}`)}
          className="flex items-center gap-1 text-sm text-stone-500 hover:text-stone-700 mb-2"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back
        </button>
        <h1 className="text-lg font-bold text-stone-900">{contract.jobNickName}</h1>
      </div>

      {/* Steps */}
      <div className="flex gap-1 mb-6">
        {steps.map((step, i) => {
          const isComplete = contract.builderSteps?.find(
            (bs: any) => bs.code === step.id && bs.status === 'complete'
          );
          const isCurrent = i === currentStep;

          return (
            <button
              key={step.id}
              onClick={() => setCurrentStep(i)}
              className={`flex-1 py-2 text-xs font-semibold rounded transition-colors ${
                isCurrent
                  ? 'bg-amber-700 text-white'
                  : isComplete
                  ? 'bg-green-100 text-green-800'
                  : 'bg-stone-200 text-stone-600 hover:bg-stone-300'
              }`}
            >
              {step.label}
              {isComplete && !isCurrent && <CheckIcon className="w-3 h-3 inline ml-1" />}
            </button>
          );
        })}
      </div>

      {/* Form */}
      <div className="card">
        <form onSubmit={handleSubmit(saveStep)}>
          {/* Customer */}
          {currentStepData.id === 'whoWhere' && (
            <div className="space-y-4">
              <div>
                <label className="label">Customer</label>
                <select className="input" {...register('ownerId')} defaultValue={contract.owner?.id}>
                  <option value="">Select customer...</option>
                  {homeowners.map((hw) => (
                    <option key={hw.id} value={hw.id}>
                      {hw.user.firstName} {hw.user.lastName} ({hw.user.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="border-t border-stone-200 pt-4">
                <p className="label">Site Address</p>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    className="input"
                    placeholder="Address line 1"
                    {...register('siteAddress.addressLine1')}
                    defaultValue={contract.siteAddress?.addressLine1}
                  />
                  <input
                    type="text"
                    className="input"
                    placeholder="Address line 2"
                    {...register('siteAddress.addressLine2')}
                    defaultValue={contract.siteAddress?.addressLine2}
                  />
                  <input
                    type="text"
                    className="input"
                    placeholder="Town/City"
                    {...register('siteAddress.addressTown')}
                    defaultValue={contract.siteAddress?.addressTown}
                  />
                  <input
                    type="text"
                    className="input"
                    placeholder="Postcode"
                    {...register('siteAddress.addressPostcode')}
                    defaultValue={contract.siteAddress?.addressPostcode}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Work */}
          {currentStepData.id === 'jobDetails' && (
            <div className="space-y-4">
              <div>
                <label className="label">Work Description</label>
                <textarea
                  rows={5}
                  className="input resize-none"
                  placeholder="Describe the work..."
                  {...register('worksDescription')}
                  defaultValue={contract.worksDescription}
                />
              </div>
              <div>
                <label className="label">Exclusions <span className="text-stone-400 font-normal">(optional)</span></label>
                <textarea
                  rows={3}
                  className="input resize-none"
                  placeholder="What's NOT included..."
                  {...register('workExclusions')}
                />
              </div>
            </div>
          )}

          {/* Payment */}
          {currentStepData.id === 'payments' && (
            <div className="space-y-4">
              <div>
                <label className="label">Total (inc. VAT)</label>
                <div className="relative max-w-xs">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500 font-semibold">£</span>
                  <input
                    type="number"
                    step="0.01"
                    className="input pl-7"
                    placeholder="0.00"
                    {...register('totalCostInc')}
                    defaultValue={contract.totalCostInc}
                  />
                </div>
              </div>

              <div className="border-t border-stone-200 pt-4">
                <label className="label">Payment Terms</label>
                <div className="space-y-2">
                  {[
                    { value: '1', label: 'Full Payment in Advance' },
                    { value: '2', label: 'Upon Completion' },
                    { value: '3', label: 'Milestone Payments' },
                  ].map((option) => (
                    <label key={option.value} className="flex items-center gap-3 p-3 rounded border border-stone-200 cursor-pointer hover:bg-stone-50">
                      <input
                        type="radio"
                        value={option.value}
                        className="text-amber-700 focus:ring-amber-600"
                        {...register('paymentType')}
                        defaultChecked={contract.paymentType === option.value}
                      />
                      <span className="text-sm text-stone-700">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Schedule */}
          {currentStepData.id === 'siteAccess' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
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
                  <select className="input" {...register('durationPeriod')} defaultValue={contract.durationPeriod || 'weeks'}>
                    <option value="days">Days</option>
                    <option value="weeks">Weeks</option>
                    <option value="months">Months</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="rounded border-stone-300 text-amber-700 focus:ring-amber-600"
                  {...register('datesAreProvisional')}
                />
                <span className="text-sm text-stone-600">Dates are provisional</span>
              </label>
            </div>
          )}

          {/* Insurance */}
          {currentStepData.id === 'documentsWarranties' && (
            <div className="space-y-4">
              <div>
                <label className="label">Your Insurance</label>
                <div className="space-y-2">
                  {[
                    { id: 'professionalIndemnity', label: 'Professional Indemnity' },
                    { id: 'publicLiability', label: 'Public Liability' },
                    { id: 'allRisksCover', label: 'All Risks Cover' },
                  ].map((ins) => (
                    <label key={ins.id} className="flex items-center gap-3 p-3 rounded border border-stone-200 cursor-pointer hover:bg-stone-50">
                      <input
                        type="checkbox"
                        className="rounded border-stone-300 text-amber-700 focus:ring-amber-600"
                        {...register(`tradeInsurances.${ins.id}`)}
                      />
                      <span className="text-sm text-stone-700">{ins.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="border-t border-stone-200 pt-4">
                <label className="label">Client Insurance</label>
                <div className="space-y-2">
                  {[
                    { id: 'insuranceOfExistingStructure', label: 'Insurance of Existing Structure' },
                    { id: 'allRisksCover', label: 'All Risks Cover' },
                  ].map((ins) => (
                    <label key={ins.id} className="flex items-center gap-3 p-3 rounded border border-stone-200 cursor-pointer hover:bg-stone-50">
                      <input
                        type="checkbox"
                        className="rounded border-stone-300 text-amber-700 focus:ring-amber-600"
                        {...register(`clientInsurances.${ins.id}`)}
                      />
                      <span className="text-sm text-stone-700">{ins.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-stone-200">
            <button
              type="button"
              onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
              className="btn-secondary"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              Back
            </button>

            {isLastStep ? (
              <button type="button" onClick={handleSubmitContract} disabled={isSaving} className="btn-primary">
                {isSaving ? 'Sending...' : 'Submit to Customer'}
              </button>
            ) : (
              <button type="submit" disabled={isSaving} className="btn-primary">
                {isSaving ? 'Saving...' : 'Continue'}
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
