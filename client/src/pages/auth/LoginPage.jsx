import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Leaf, Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../utils/errorHandler';
import ecoLoginBg from '../../assets/eco-login-bg.jpg';
import toast from 'react-hot-toast';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required')
});

const LoginPage = ({ initialPortal = 'client' }) => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const redirectUrl = searchParams.get('redirect');
  const portalParam = searchParams.get('portal');

  const resolvedInitialPortal =
    portalParam === 'admin' || (redirectUrl && redirectUrl.startsWith('/admin'))
      ? 'admin'
      : initialPortal;

  const [portal, setPortal] = useState(resolvedInitialPortal);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setPortal(resolvedInitialPortal);
  }, [resolvedInitialPortal]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const res = await login(data.email, data.password);
      toast.success(res.message || 'Login successful');

      if (redirectUrl) {
        navigate(redirectUrl);
      } else if (res.user.role === 'admin') {
        navigate('/admin/overview');
      } else {
        navigate('/client/overview');
      }
    } catch (err) {
      const msg = getErrorMessage(err, 'Login failed. Please check your credentials.');
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillAdminDemo = () => {
    setPortal('admin');
    setValue('email', 'admin@ecoreport.org', { shouldValidate: true });
    setValue('password', 'Admin@123456', { shouldValidate: true });
    toast.success('Admin demo credentials populated');
  };

  const fillClientDemo = () => {
    setPortal('client');
    setValue('email', 'kavitha.ramesh@example.com', { shouldValidate: true });
    setValue('password', 'Citizen@123', { shouldValidate: true });
    toast.success('Citizen demo credentials populated');
  };

  const isAdminPortal = portal === 'admin';

  return (
    <section className="relative min-h-[calc(100vh-4.5rem)] w-full overflow-hidden bg-eco-surface flex flex-col items-center justify-center px-4 py-10 sm:py-12">
      {/* Full-bleed botanical & clean-energy background framing the login card */}
      <img
        src={ecoLoginBg}
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center z-0"
      />

      {/* Main Login Card */}
      <div className="relative z-10 w-full max-w-md bg-white/95 backdrop-blur-sm rounded-2xl border border-forest-200 shadow-xl p-6 sm:p-9 space-y-5">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 mb-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-800 rounded-lg"
          >
            <div className="w-10 h-10 rounded-xl bg-forest-800 text-white flex items-center justify-center shadow-md">
              <Leaf className="w-5 h-5 text-forest-300" />
            </div>
            <span className="text-2xl font-extrabold text-gray-900">
              Eco<span className="text-forest-800">Report</span>
            </span>
          </Link>

          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            {isAdminPortal ? 'Municipal Admin Sign In' : 'Citizen Sign In'}
          </h1>
          <p className="text-xs text-gray-600">
            {isAdminPortal
              ? 'Review incoming city reports, update statuses, and manage wards.'
              : 'Report civic issues across Bengaluru and track municipal updates.'}
          </p>
        </div>

        {/* Citizen / Admin Portal Switcher */}
        <div
          role="tablist"
          aria-label="Select login portal"
          className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-forest-50 border border-forest-100"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isAdminPortal}
            onClick={() => setPortal('client')}
            className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-800 ${
              !isAdminPortal
                ? 'bg-forest-800 text-white shadow-sm'
                : 'text-gray-700 hover:text-forest-800'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Citizen</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isAdminPortal}
            onClick={() => setPortal('admin')}
            className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-800 ${
              isAdminPortal
                ? 'bg-forest-900 text-white shadow-sm'
                : 'text-gray-700 hover:text-forest-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Admin</span>
          </button>
        </div>

        {/* Quick Demo Autofill */}
        <div className="p-3 bg-forest-50/80 rounded-xl border border-forest-200 space-y-2 text-xs">
          <p className="font-bold text-forest-900 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-forest-700" />
            <span>Quick Demo Autofill</span>
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={fillClientDemo}
              className={`py-1.5 px-2 rounded-lg font-semibold transition-colors flex items-center justify-center gap-1 border focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-800 ${
                !isAdminPortal
                  ? 'bg-white border-forest-600 text-forest-900 shadow-xs'
                  : 'bg-white border-forest-200 text-forest-800 hover:bg-forest-100/60'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Demo Citizen</span>
            </button>
            <button
              type="button"
              onClick={fillAdminDemo}
              className={`py-1.5 px-2 rounded-lg font-semibold transition-colors flex items-center justify-center gap-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-800 ${
                isAdminPortal
                  ? 'bg-forest-900 text-forest-200 shadow-xs'
                  : 'bg-slate-800 text-forest-300 hover:bg-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Demo Admin</span>
            </button>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5"
            >
              {isAdminPortal ? 'Official Email Address' : 'Email Address'}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                {...register('email')}
                placeholder={isAdminPortal ? 'admin@ecoreport.org' : 'name@example.com'}
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800 transition-all ${
                  errors.email ? 'border-rose-400 bg-rose-50/30' : 'border-gray-200'
                }`}
              />
            </div>
            {errors.email && (
              <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                {...register('password')}
                placeholder="Enter your password"
                className={`w-full pl-10 pr-11 py-2.5 rounded-xl border text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800 transition-all ${
                  errors.password ? 'border-rose-400 bg-rose-50/30' : 'border-gray-200'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-800 rounded"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-4 bg-forest-800 hover:bg-forest-900 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-forest-800"
          >
            {isSubmitting ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>
                  {isAdminPortal ? 'Sign In to Admin Portal' : 'Sign In to Citizen Dashboard'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Footer Link */}
        <div className="pt-4 border-t border-gray-100 text-center text-xs text-gray-600">
          {isAdminPortal ? (
            <span>
              Reporting a local issue as a resident?{' '}
              <button
                type="button"
                onClick={() => setPortal('client')}
                className="font-bold text-forest-800 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-800 rounded"
              >
                Switch to Citizen Login
              </button>
            </span>
          ) : (
            <span>
              Don&apos;t have an account yet?{' '}
              <Link to="/register" className="font-bold text-forest-800 hover:underline">
                Register as a Citizen
              </Link>
            </span>
          )}
        </div>
      </div>
    </section>
  );
};

export default LoginPage;
