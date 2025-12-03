'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { EyeIcon, EyeSlashIcon, WrenchScrewdriverIcon, HomeIcon } from '@heroicons/react/24/outline';
import { useAuthStore } from '@/lib/store';

interface RegisterForm {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  phoneNo?: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerUser, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<'ROLE_TRADE' | 'ROLE_CLIENT'>('ROLE_TRADE');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterForm>();

  const password = watch('password');

  const onSubmit = async (data: RegisterForm) => {
    try {
      await registerUser({
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNo: data.phoneNo,
        role,
      });
      toast.success('Account created successfully!');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Link href="/" className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-amber-500 flex items-center justify-center">
              <span className="text-white font-bold text-xl">N</span>
            </div>
            <span className="text-xl font-bold text-white">Naileddown</span>
          </Link>

          <h1 className="text-3xl font-bold text-white mb-2">Create your free account</h1>
          <p className="text-slate-400 mb-8">
            100% free — no credit card required, no hidden fees
          </p>

          {/* Role Selection */}
          <div className="mb-8">
            <label className="label mb-3">I am a...</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setRole('ROLE_TRADE')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  role === 'ROLE_TRADE'
                    ? 'border-brand-500 bg-brand-500/10'
                    : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                }`}
              >
                <WrenchScrewdriverIcon className={`w-8 h-8 mx-auto mb-2 ${
                  role === 'ROLE_TRADE' ? 'text-brand-400' : 'text-slate-400'
                }`} />
                <p className={`font-medium ${role === 'ROLE_TRADE' ? 'text-white' : 'text-slate-300'}`}>
                  Trade / Contractor
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Create and send contracts
                </p>
              </button>
              <button
                type="button"
                onClick={() => setRole('ROLE_CLIENT')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  role === 'ROLE_CLIENT'
                    ? 'border-brand-500 bg-brand-500/10'
                    : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                }`}
              >
                <HomeIcon className={`w-8 h-8 mx-auto mb-2 ${
                  role === 'ROLE_CLIENT' ? 'text-brand-400' : 'text-slate-400'
                }`} />
                <p className={`font-medium ${role === 'ROLE_CLIENT' ? 'text-white' : 'text-slate-300'}`}>
                  Homeowner / Client
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Review and sign contracts
                </p>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="label">
                  First Name
                </label>
                <input
                  id="firstName"
                  type="text"
                  className={`input ${errors.firstName ? 'input-error' : ''}`}
                  placeholder="John"
                  {...register('firstName', { required: 'Required' })}
                />
                {errors.firstName && (
                  <p className="mt-1 text-xs text-red-400">{errors.firstName.message}</p>
                )}
              </div>
              <div>
                <label htmlFor="lastName" className="label">
                  Last Name
                </label>
                <input
                  id="lastName"
                  type="text"
                  className={`input ${errors.lastName ? 'input-error' : ''}`}
                  placeholder="Smith"
                  {...register('lastName', { required: 'Required' })}
                />
                {errors.lastName && (
                  <p className="mt-1 text-xs text-red-400">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="email" className="label">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                className={`input ${errors.email ? 'input-error' : ''}`}
                placeholder="you@example.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address',
                  },
                })}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="phoneNo" className="label">
                Phone Number <span className="text-slate-500">(optional)</span>
              </label>
              <input
                id="phoneNo"
                type="tel"
                className="input"
                placeholder="07700 900123"
                {...register('phoneNo')}
              />
            </div>

            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className={`input pr-10 ${errors.password ? 'input-error' : ''}`}
                  placeholder="••••••••"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'At least 6 characters',
                    },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300"
                >
                  {showPassword ? (
                    <EyeSlashIcon className="w-5 h-5" />
                  ) : (
                    <EyeIcon className="w-5 h-5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="label">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                className={`input ${errors.confirmPassword ? 'input-error' : ''}`}
                placeholder="••••••••"
                {...register('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: (value) => value === password || 'Passwords do not match',
                })}
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-400">{errors.confirmPassword.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-slate-400 text-sm">
            By creating an account, you agree to our{' '}
            <Link href="/policies/terms" className="text-brand-400 hover:text-brand-300">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="/policies/privacy" className="text-brand-400 hover:text-brand-300">
              Privacy Policy
            </Link>
          </p>

          <p className="mt-4 text-center text-slate-400">
            Already have an account?{' '}
            <Link href="/login" className="text-brand-400 hover:text-brand-300 font-medium">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>

      {/* Right side - Branding */}
      <div className="hidden lg:flex flex-1 items-center justify-center bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-20" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/20 blur-[100px] rounded-full" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-500/20 blur-[100px] rounded-full" />
        
        <div className="relative z-10 text-center px-12">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-500 to-amber-500 flex items-center justify-center mx-auto mb-8">
            <span className="text-white font-bold text-4xl">N</span>
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">
            100% Free Forever
          </h2>
          <p className="text-slate-400 max-w-md">
            Create unlimited contracts. No credit card required. No hidden fees. Free forever.
          </p>
        </div>
      </div>
    </div>
  );
}

