'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import {
  ClipboardDocumentListIcon,
  ArrowLeftIcon,
  PhotoIcon,
} from '@heroicons/react/24/outline';
import { classifiedsApi } from '@/lib/api';

interface ClassifiedForm {
  title: string;
  type: string;
  details: string;
  budget: string;
  timeline: string;
  addressTown: string;
  addressPostcode: string;
}

const jobTypes = [
  'Bathroom Fitting',
  'Building',
  'Carpentry / Joinery',
  'Electrics',
  'Flooring',
  'Landscaping',
  'Heating / Gas Work',
  'Painting & Decorating',
  'Plastering',
  'Plumbing',
  'Roofing',
  'Tiling',
  'Kitchen Fitting',
  'Other',
];

const budgetOptions = [
  { value: '1', label: 'Under £100' },
  { value: '2', label: 'Under £250' },
  { value: '3', label: 'Under £500' },
  { value: '4', label: 'Under £1,000' },
  { value: '5', label: 'Under £2,000' },
  { value: '6', label: 'Under £4,000' },
  { value: '7', label: 'Under £8,000' },
  { value: '8', label: 'Over £10,000' },
];

const timelineOptions = [
  { value: '1', label: 'ASAP' },
  { value: '2', label: 'Within 2 days' },
  { value: '3', label: 'Within 2 weeks' },
  { value: '4', label: 'Within 2 months' },
  { value: '5', label: 'Flexible' },
];

export default function NewClassifiedPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ClassifiedForm>();

  const onSubmit = async (data: ClassifiedForm) => {
    setIsSubmitting(true);
    try {
      const response = await classifiedsApi.create({
        title: data.title,
        type: data.type,
        details: data.details,
        budget: data.budget,
        timeline: data.timeline,
        address: {
          town: data.addressTown,
          postcode: data.addressPostcode,
        },
      });

      toast.success('Job posted successfully!');
      router.push(`/classifieds/${response.data.uuid}`);
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to post job');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => router.push('/classifieds')}
          className="flex items-center gap-2 text-slate-400 hover:text-white mb-4"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Job Board
        </button>

        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center">
            <ClipboardDocumentListIcon className="w-6 h-6 text-brand-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Post a Job</h1>
            <p className="text-slate-400">Get quotes from local trades</p>
          </div>
        </div>
      </div>

      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit(onSubmit)}
        className="card space-y-6"
      >
        {/* Title */}
        <div>
          <label className="label">Job Title</label>
          <input
            type="text"
            className={`input ${errors.title ? 'input-error' : ''}`}
            placeholder="e.g., Bathroom renovation needed"
            {...register('title', { required: 'Title is required' })}
          />
          {errors.title && (
            <p className="mt-1 text-sm text-red-400">{errors.title.message}</p>
          )}
        </div>

        {/* Type */}
        <div>
          <label className="label">Job Type</label>
          <select
            className={`input ${errors.type ? 'input-error' : ''}`}
            {...register('type', { required: 'Please select a job type' })}
          >
            <option value="">Select a type...</option>
            {jobTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          {errors.type && (
            <p className="mt-1 text-sm text-red-400">{errors.type.message}</p>
          )}
        </div>

        {/* Details */}
        <div>
          <label className="label">Job Description</label>
          <textarea
            rows={6}
            className={`input resize-none ${errors.details ? 'input-error' : ''}`}
            placeholder="Describe the work you need done in as much detail as possible..."
            {...register('details', { required: 'Please describe the job' })}
          />
          {errors.details && (
            <p className="mt-1 text-sm text-red-400">{errors.details.message}</p>
          )}
        </div>

        {/* Budget & Timeline */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Budget</label>
            <select
              className="input"
              {...register('budget')}
            >
              <option value="">Select budget...</option>
              {budgetOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Timeline</label>
            <select
              className="input"
              {...register('timeline')}
            >
              <option value="">Select timeline...</option>
              {timelineOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="label">Location</label>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              className="input"
              placeholder="Town/City"
              {...register('addressTown')}
            />
            <input
              type="text"
              className="input"
              placeholder="Postcode"
              {...register('addressPostcode')}
            />
          </div>
        </div>

        {/* Images placeholder */}
        <div>
          <label className="label">Photos (optional)</label>
          <div className="border-2 border-dashed border-slate-700 rounded-lg p-8 text-center">
            <PhotoIcon className="w-10 h-10 text-slate-600 mx-auto mb-2" />
            <p className="text-slate-400 text-sm">
              Drag and drop images here, or click to upload
            </p>
            <p className="text-slate-500 text-xs mt-1">
              PNG, JPG up to 10MB
            </p>
          </div>
        </div>

        {/* Submit */}
        <div className="pt-4 border-t border-slate-800">
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full"
          >
            {isSubmitting ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              'Post Job'
            )}
          </button>
        </div>
      </motion.form>
    </div>
  );
}

