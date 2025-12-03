'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import {
  UserCircleIcon,
  KeyIcon,
  BellIcon,
  BuildingOfficeIcon,
  CreditCardIcon,
} from '@heroicons/react/24/outline';
import { useAuthStore } from '@/lib/store';
import { usersApi, uploadsApi } from '@/lib/api';

interface ProfileForm {
  firstName: string;
  lastName: string;
  phoneNo?: string;
}

interface TradeForm {
  companyName?: string;
  tradeName?: string;
  companyUTR?: string;
  vatNumber?: string;
  advertisingDescription?: string;
}

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const tabs = [
  { id: 'profile', name: 'Profile', icon: UserCircleIcon },
  { id: 'business', name: 'Business', icon: BuildingOfficeIcon },
  { id: 'security', name: 'Security', icon: KeyIcon },
  { id: 'notifications', name: 'Notifications', icon: BellIcon },
];

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [isLoading, setIsLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const isTrade = user?.roles?.includes('ROLE_TRADE');

  const profileForm = useForm<ProfileForm>({
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phoneNo: user?.phoneNo || '',
    },
  });

  const tradeForm = useForm<TradeForm>({
    defaultValues: {
      companyName: user?.trade?.companyName || '',
      tradeName: user?.trade?.tradeName || '',
      companyUTR: user?.trade?.companyUTR || '',
      vatNumber: user?.trade?.vatNumber || '',
      advertisingDescription: user?.trade?.advertisingDescription || '',
    },
  });

  const passwordForm = useForm<PasswordForm>();

  const handleProfileUpdate = async (data: ProfileForm) => {
    if (!user) return;
    setIsLoading(true);
    try {
      await usersApi.update(user.id, data);
      updateUser(data);
      toast.success('Profile updated');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTradeUpdate = async (data: TradeForm) => {
    if (!user) return;
    setIsLoading(true);
    try {
      await usersApi.updateTrade(user.id, data);
      toast.success('Business details updated');
    } catch (error) {
      toast.error('Failed to update business details');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordChange = async (data: PasswordForm) => {
    if (!user) return;
    if (data.newPassword !== data.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setIsLoading(true);
    try {
      await usersApi.changePassword(user.id, data.currentPassword, data.newPassword);
      toast.success('Password changed');
      passwordForm.reset();
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const response = await uploadsApi.uploadProfile(file);
      updateUser({ profileImage: response.data.url });
      toast.success('Profile image updated');
    } catch (error) {
      toast.error('Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Settings</h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {tabs.map((tab) => {
          if (tab.id === 'business' && !isTrade) return null;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-brand-500/10 text-brand-400'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.name}
            </button>
          );
        })}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="card space-y-6">
          {/* Avatar */}
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-brand-500 to-amber-500 flex items-center justify-center overflow-hidden">
                {user?.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt={user.firstName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-white font-bold text-2xl">
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </span>
                )}
              </div>
              <label className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center cursor-pointer hover:bg-slate-700 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="sr-only"
                  disabled={uploadingImage}
                />
                {uploadingImage ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <UserCircleIcon className="w-4 h-4 text-slate-400" />
                )}
              </label>
            </div>
            <div>
              <p className="font-medium text-white">{user?.firstName} {user?.lastName}</p>
              <p className="text-sm text-slate-400">{user?.email}</p>
            </div>
          </div>

          <form onSubmit={profileForm.handleSubmit(handleProfileUpdate)} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">First Name</label>
                <input
                  type="text"
                  className="input"
                  {...profileForm.register('firstName', { required: true })}
                />
              </div>
              <div>
                <label className="label">Last Name</label>
                <input
                  type="text"
                  className="input"
                  {...profileForm.register('lastName', { required: true })}
                />
              </div>
            </div>
            <div>
              <label className="label">Phone Number</label>
              <input
                type="tel"
                className="input"
                placeholder="07700 900123"
                {...profileForm.register('phoneNo')}
              />
            </div>
            <div className="pt-4">
              <button type="submit" disabled={isLoading} className="btn-primary">
                {isLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Business Tab */}
      {activeTab === 'business' && isTrade && (
        <div className="card">
          <form onSubmit={tradeForm.handleSubmit(handleTradeUpdate)} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Company Name</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Your Company Ltd"
                  {...tradeForm.register('companyName')}
                />
              </div>
              <div>
                <label className="label">Trading Name</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Your Trade"
                  {...tradeForm.register('tradeName')}
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">UTR Number</label>
                <input
                  type="text"
                  className="input"
                  placeholder="1234567890"
                  {...tradeForm.register('companyUTR')}
                />
              </div>
              <div>
                <label className="label">VAT Number</label>
                <input
                  type="text"
                  className="input"
                  placeholder="GB123456789"
                  {...tradeForm.register('vatNumber')}
                />
              </div>
            </div>
            <div>
              <label className="label">Business Description</label>
              <textarea
                rows={4}
                className="input resize-none"
                placeholder="Tell customers about your business..."
                {...tradeForm.register('advertisingDescription')}
              />
            </div>
            <div className="pt-4">
              <button type="submit" disabled={isLoading} className="btn-primary">
                {isLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Change Password</h3>
          <form onSubmit={passwordForm.handleSubmit(handlePasswordChange)} className="space-y-4">
            <div>
              <label className="label">Current Password</label>
              <input
                type="password"
                className="input"
                {...passwordForm.register('currentPassword', { required: true })}
              />
            </div>
            <div>
              <label className="label">New Password</label>
              <input
                type="password"
                className="input"
                {...passwordForm.register('newPassword', {
                  required: true,
                  minLength: { value: 6, message: 'At least 6 characters' },
                })}
              />
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input
                type="password"
                className="input"
                {...passwordForm.register('confirmPassword', { required: true })}
              />
            </div>
            <div className="pt-4">
              <button type="submit" disabled={isLoading} className="btn-primary">
                {isLoading ? 'Changing...' : 'Change Password'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Notification Preferences</h3>
          <div className="space-y-4">
            {[
              { id: 'email_contracts', label: 'Contract updates', description: 'Get notified about contract changes' },
              { id: 'email_payments', label: 'Payment reminders', description: 'Receive payment due notifications' },
              { id: 'email_defects', label: 'Defect reports', description: 'Get notified when defects are reported' },
              { id: 'email_marketing', label: 'Marketing', description: 'Receive tips and product updates' },
            ].map((pref) => (
              <label key={pref.id} className="flex items-start gap-4 p-4 rounded-lg bg-slate-800/30 cursor-pointer hover:bg-slate-800/50 transition-colors">
                <input
                  type="checkbox"
                  defaultChecked
                  className="mt-1 w-4 h-4 rounded border-slate-600 bg-slate-800 text-brand-500 focus:ring-brand-500 focus:ring-offset-slate-950"
                />
                <div>
                  <p className="font-medium text-white">{pref.label}</p>
                  <p className="text-sm text-slate-400">{pref.description}</p>
                </div>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

