'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
      toast.success('Account created!');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded bg-amber-700 flex items-center justify-center">
              <span className="text-white font-bold text-xl">N</span>
            </div>
            <span className="text-xl font-bold text-stone-900">Naileddown</span>
          </Link>
        </div>

        {/* Card */}
        <div className="card">
          <h1 className="text-lg font-bold text-stone-900 mb-1">Create account</h1>
          <p className="text-sm text-stone-500 mb-6">Free contract management for UK trades</p>

          {/* Role Selection */}
          <div className="mb-6">
            <label className="label">I am a...</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('ROLE_TRADE')}
                className={`p-3 rounded-md border-2 text-center transition-colors ${
                  role === 'ROLE_TRADE'
                    ? 'border-amber-600 bg-amber-50'
                    : 'border-stone-200 hover:border-stone-300'
                }`}
              >
                <WrenchScrewdriverIcon className={`w-6 h-6 mx-auto mb-1 ${
                  role === 'ROLE_TRADE' ? 'text-amber-700' : 'text-stone-400'
                }`} />
                <p className={`text-sm font-semibold ${role === 'ROLE_TRADE' ? 'text-amber-900' : 'text-stone-700'}`}>
                  Trade
                </p>
              </button>
              <button
                type="button"
                onClick={() => setRole('ROLE_CLIENT')}
                className={`p-3 rounded-md border-2 text-center transition-colors ${
                  role === 'ROLE_CLIENT'
                    ? 'border-green-600 bg-green-50'
                    : 'border-stone-200 hover:border-stone-300'
                }`}
              >
                <HomeIcon className={`w-6 h-6 mx-auto mb-1 ${
                  role === 'ROLE_CLIENT' ? 'text-green-700' : 'text-stone-400'
                }`} />
                <p className={`text-sm font-semibold ${role === 'ROLE_CLIENT' ? 'text-green-900' : 'text-stone-700'}`}>
                  Homeowner
                </p>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="firstName" className="label">First Name</label>
                <input
                  id="firstName"
                  type="text"
                  className={`input ${errors.firstName ? 'input-error' : ''}`}
                  placeholder="John"
                  {...register('firstName', { required: 'Required' })}
                />
              </div>
              <div>
                <label htmlFor="lastName" className="label">Last Name</label>
                <input
                  id="lastName"
                  type="text"
                  className={`input ${errors.lastName ? 'input-error' : ''}`}
                  placeholder="Smith"
                  {...register('lastName', { required: 'Required' })}
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="label">Email</label>
              <input
                id="email"
                type="email"
                className={`input ${errors.email ? 'input-error' : ''}`}
                placeholder="you@example.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email' },
                })}
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="phoneNo" className="label">Phone <span className="text-stone-400 font-normal">(optional)</span></label>
              <input
                id="phoneNo"
                type="tel"
                className="input"
                placeholder="07700 900123"
                {...register('phoneNo')}
              />
            </div>

            <div>
              <label htmlFor="password" className="label">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className={`input pr-10 ${errors.password ? 'input-error' : ''}`}
                  placeholder="••••••••"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Min 6 characters' },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                >
                  {showPassword ? <EyeSlashIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="label">Confirm Password</label>
              <input
                id="confirmPassword"
                type="password"
                className={`input ${errors.confirmPassword ? 'input-error' : ''}`}
                placeholder="••••••••"
                {...register('confirmPassword', {
                  required: 'Please confirm',
                  validate: (value) => value === password || 'Passwords don\'t match',
                })}
              />
              {errors.confirmPassword && <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>}
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary w-full">
              {isLoading ? 'Creating...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-4 text-xs text-stone-500 text-center">
            By signing up, you agree to our{' '}
            <Link href="/policies/terms" className="text-amber-700 hover:underline">Terms</Link>
            {' '}and{' '}
            <Link href="/policies/privacy" className="text-amber-700 hover:underline">Privacy Policy</Link>
          </p>
        </div>

        <p className="mt-6 text-center text-sm text-stone-600">
          Already have an account?{' '}
          <Link href="/login" className="text-amber-700 hover:text-amber-800 font-semibold">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
