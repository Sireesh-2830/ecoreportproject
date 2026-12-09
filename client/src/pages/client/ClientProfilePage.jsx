import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Mail, MapPin, Phone, Lock, Save, KeyRound, ShieldCheck, TreePine, Award, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/authService';
import { rewardService } from '../../services/rewardService';
import toast from 'react-hot-toast';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  city: z.string().min(2, 'City is required'),
  phone: z.string().optional()
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
  confirmNewPassword: z.string().min(6, 'Confirm password is required')
}).refine(data => data.newPassword === data.confirmNewPassword, {
  message: 'New passwords do not match',
  path: ['confirmNewPassword']
});

const ClientProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [impactSummary, setImpactSummary] = useState({
    rewardPoints: user?.rewardPoints || 0,
    totalPointsEarned: user?.totalPointsEarned || 0,
    treesPlanted: user?.treesPlanted || 0,
    resolvedReports: 0
  });

  useEffect(() => {
    const loadImpact = async () => {
      try {
        const res = await rewardService.getOverview();
        if (res?.success && res.summary) {
          setImpactSummary(res.summary);
          updateUser({
            rewardPoints: res.summary.rewardPoints,
            totalPointsEarned: res.summary.totalPointsEarned,
            treesPlanted: res.summary.treesPlanted
          });
        }
      } catch {
        // Keep cached auth context values if rewards summary fails
      }
    };
    loadImpact();
  }, []);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors }
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      city: user?.city || '',
      phone: user?.phone || ''
    }
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors }
  } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: ''
    }
  });

  const onUpdateProfile = async (formData) => {
    setIsUpdatingProfile(true);
    try {
      const res = await authService.updateProfile(formData);
      updateUser(res.user);
      toast.success('Profile details updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const onChangePassword = async (formData) => {
    setIsChangingPassword(true);
    try {
      const res = await authService.changePassword(formData);
      toast.success(res.message || 'Password changed successfully!');
      resetPasswordForm();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Account & Security</h2>
        <p className="text-xs text-gray-500 mt-1">
          Manage your personal details, municipality preference, and environmental impact record.
        </p>
      </div>

      {/* Environmental Contribution & Tree Support Banner */}
      <div className="bg-forest-50 rounded-2xl border border-forest-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-forest-800 text-forest-200 flex items-center justify-center flex-shrink-0">
            <TreePine className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-bold text-forest-900">
              {impactSummary.treesPlanted > 0
                ? `You helped support ${impactSummary.treesPlanted} tree planting${
                    impactSummary.treesPlanted === 1 ? '' : 's'
                  }.`
                : 'Earn 150 EcoPoints to support your first Bengaluru tree planting.'}
            </p>
            <p className="text-xs text-gray-700">
              Available Balance: <strong className="text-forest-900">{impactSummary.rewardPoints} EcoPoints</strong> | Lifetime Earned:{' '}
              <strong>{impactSummary.totalPointsEarned} pts</strong>
            </p>
          </div>
        </div>

        <Link
          to="/client/rewards"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white text-xs font-bold transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Award className="w-4 h-4" />
          <span>Open Eco Rewards</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Profile Information */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <User className="w-5 h-5 text-forest-800" />
            <h3 className="text-base font-bold text-gray-900">Personal Details</h3>
          </div>

          <form onSubmit={handleProfileSubmit(onUpdateProfile)} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Full Name
              </label>
              <input
                type="text"
                {...registerProfile('name')}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
              {profileErrors.name && (
                <p className="text-xs text-rose-600 mt-1">{profileErrors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Email Address <span className="text-gray-400 font-normal lowercase">(read only)</span>
              </label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-sm cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                City / Municipality
              </label>
              <input
                type="text"
                {...registerProfile('city')}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
              {profileErrors.city && (
                <p className="text-xs text-rose-600 mt-1">{profileErrors.city.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Phone Number
              </label>
              <input
                type="text"
                {...registerProfile('phone')}
                placeholder="+1 (555) 000-0000"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
            </div>

            <button
              type="submit"
              disabled={isUpdatingProfile}
              className="w-full py-2.5 bg-forest-800 hover:bg-forest-900 text-white font-bold text-sm rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              {isUpdatingProfile ? 'Saving Changes...' : 'Save Profile Details'}
            </button>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <KeyRound className="w-5 h-5 text-forest-800" />
            <h3 className="text-base font-bold text-gray-900">Change Password</h3>
          </div>

          <form onSubmit={handlePasswordSubmit(onChangePassword)} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Current Password
              </label>
              <input
                type="password"
                {...registerPassword('currentPassword')}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
              {passwordErrors.currentPassword && (
                <p className="text-xs text-rose-600 mt-1">
                  {passwordErrors.currentPassword.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                New Password
              </label>
              <input
                type="password"
                {...registerPassword('newPassword')}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
              {passwordErrors.newPassword && (
                <p className="text-xs text-rose-600 mt-1">{passwordErrors.newPassword.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                {...registerPassword('confirmNewPassword')}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
              {passwordErrors.confirmNewPassword && (
                <p className="text-xs text-rose-600 mt-1">
                  {passwordErrors.confirmNewPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isChangingPassword}
              className="w-full py-2.5 bg-gray-900 hover:bg-black text-white font-bold text-sm rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4 text-emerald-400" />
              {isChangingPassword ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ClientProfilePage;
