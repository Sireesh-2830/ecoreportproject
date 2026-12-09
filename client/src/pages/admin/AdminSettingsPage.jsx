import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Settings,
  Shield,
  Server,
  Database,
  Cloud,
  Lock,
  User,
  Save,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/authService';
import toast from 'react-hot-toast';

const profileSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  city: z.string().min(2, 'City is required'),
  phone: z.string().optional()
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters'),
  confirmNewPassword: z.string().min(6, 'Confirm password is required')
}).refine(data => data.newPassword === data.confirmNewPassword, {
  message: 'New passwords do not match',
  path: ['confirmNewPassword']
});

const AdminSettingsPage = () => {
  const { user, updateUser } = useAuth();
  const [isUpdating, setIsUpdating] = useState(false);
  const [isChangingPass, setIsChangingPass] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      city: user?.city || '',
      phone: user?.phone || ''
    }
  });

  const {
    register: registerPass,
    handleSubmit: handlePassSubmit,
    reset: resetPass,
    formState: { errors: passErrors }
  } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: ''
    }
  });

  const onSaveProfile = async (data) => {
    setIsUpdating(true);
    try {
      const res = await authService.updateProfile(data);
      updateUser(res.user);
      toast.success('Administrator profile updated!');
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setIsUpdating(false);
    }
  };

  const onSavePassword = async (data) => {
    setIsChangingPass(true);
    try {
      await authService.changePassword(data);
      toast.success('Admin password updated successfully!');
      resetPass();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setIsChangingPass(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="pb-2 border-b border-gray-200">
        <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">System & Administrator Settings</h2>
        <p className="text-xs text-gray-500 mt-1">
          Monitor system services, update municipal authority configurations, and manage admin credentials.
        </p>
      </div>

      {/* System Status Indicators */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
          <Server className="w-5 h-5 text-forest-800" />
          Infrastructure & Security Status
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-1">
            <span className="text-gray-400 font-semibold uppercase tracking-wider text-[10px]">Database Engine</span>
            <p className="font-bold text-gray-900 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> MongoDB Connected
            </p>
            <p className="text-[11px] text-gray-500">Mongoose Schema Validation</p>
          </div>

          <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-1">
            <span className="text-gray-400 font-semibold uppercase tracking-wider text-[10px]">Cloud Media Storage</span>
            <p className="font-bold text-gray-900 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Cloudinary / Local
            </p>
            <p className="text-[11px] text-gray-500">5MB validation enabled</p>
          </div>

          <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-1">
            <span className="text-gray-400 font-semibold uppercase tracking-wider text-[10px]">Authentication</span>
            <p className="font-bold text-gray-900 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> JWT + Bcrypt
            </p>
            <p className="text-[11px] text-gray-500">HttpOnly cookies active</p>
          </div>

          <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-1">
            <span className="text-gray-400 font-semibold uppercase tracking-wider text-[10px]">API Security</span>
            <p className="font-bold text-gray-900 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Helmet & CORS
            </p>
            <p className="text-[11px] text-gray-500">Rate limiting enabled</p>
          </div>
        </div>
      </div>

      {/* Admin Profile & Password Change */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Profile */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
            <User className="w-5 h-5 text-forest-800" />
            <h3 className="text-base font-bold text-gray-900">Administrator Profile</h3>
          </div>

          <form onSubmit={handleProfileSubmit(onSaveProfile)} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                Official Name
              </label>
              <input
                type="text"
                {...registerProfile('name')}
                className="w-full p-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                Admin Email (Protected)
              </label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full p-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-xs cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                Municipal Headquarter City
              </label>
              <input
                type="text"
                {...registerProfile('city')}
                className="w-full p-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
            </div>

            <button
              type="submit"
              disabled={isUpdating}
              className="w-full py-2.5 bg-forest-800 hover:bg-forest-900 text-white font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              {isUpdating ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>

        {/* Change Password */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
            <Lock className="w-5 h-5 text-forest-800" />
            <h3 className="text-base font-bold text-gray-900">Change Admin Password</h3>
          </div>

          <form onSubmit={handlePassSubmit(onSavePassword)} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                Current Password
              </label>
              <input
                type="password"
                {...registerPass('currentPassword')}
                placeholder="••••••••"
                className="w-full p-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
              {passErrors.currentPassword && (
                <p className="text-rose-600 mt-1">{passErrors.currentPassword.message}</p>
              )}
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                New Secure Password
              </label>
              <input
                type="password"
                {...registerPass('newPassword')}
                placeholder="••••••••"
                className="w-full p-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
              {passErrors.newPassword && (
                <p className="text-rose-600 mt-1">{passErrors.newPassword.message}</p>
              )}
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                {...registerPass('confirmNewPassword')}
                placeholder="••••••••"
                className="w-full p-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
              {passErrors.confirmNewPassword && (
                <p className="text-rose-600 mt-1">{passErrors.confirmNewPassword.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isChangingPass}
              className="w-full py-2.5 bg-slate-900 hover:bg-black text-white font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4 text-emerald-400" />
              {isChangingPass ? 'Updating...' : 'Update Admin Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminSettingsPage;
