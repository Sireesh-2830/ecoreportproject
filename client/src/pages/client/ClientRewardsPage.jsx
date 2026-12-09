import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Coffee,
  Copy,
  Download,
  Eye,
  Gift,
  History,
  Info,
  Lock,
  MapPin,
  PlusCircle,
  RefreshCw,
  ShoppingBag,
  Ticket,
  TreePine,
  Utensils
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { rewardService } from '../../services/rewardService';
import { formatDate } from '../../utils/formatters';
import { getErrorMessage } from '../../utils/errorHandler';
import { downloadCertificatePng, renderCertificateDataUrl } from '../../utils/certificateGenerator';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';

const treeFormSchema = z.object({
  species: z.string().min(1, 'Please select a native tree species'),
  ward: z.string().min(2, 'Please select a planting location')
});

const CATEGORY_ICON_MAP = {
  'Cafe & Coffee': Coffee,
  'Hotel & Dining': Utensils,
  'Food Delivery': Utensils,
  'Local Shopping': ShoppingBag,
  'Bookshop & Stationery': BookOpen
};

const TABS = [
  { id: 'coupons', label: 'Coupons & Vouchers', icon: Ticket },
  { id: 'trees', label: 'Plant a Tree', icon: TreePine },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'history', label: 'Points Ledger', icon: History }
];

const ClientRewardsPage = () => {
  const { user, updateUser, refreshNotifications } = useAuth();
  const [activeTab, setActiveTab] = useState('coupons');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [overview, setOverview] = useState(null);
  const [redeemingId, setRedeemingId] = useState(null);
  const [markingUsedId, setMarkingUsedId] = useState(null);
  const [plantingTree, setPlantingTree] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');
  const [previewCert, setPreviewCert] = useState(null);

  const {
    register,
    handleSubmit,
    reset: resetTreeForm,
    formState: { errors: treeErrors }
  } = useForm({
    resolver: zodResolver(treeFormSchema),
    defaultValues: {
      species: 'Honge (Pongamia)',
      ward: 'Lalbagh East Ward Belt'
    }
  });

  const loadRewards = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await rewardService.getOverview();
      if (res?.success) {
        setOverview(res);
        updateUser({
          rewardPoints: res.summary.rewardPoints,
          totalPointsEarned: res.summary.totalPointsEarned,
          treesPlanted: res.summary.treesPlanted
        });
        if (res.treeProgram?.speciesOptions?.length && res.treeProgram?.wardOptions?.length) {
          resetTreeForm({
            species: res.treeProgram.speciesOptions[0],
            ward: res.treeProgram.wardOptions[0]
          });
        }
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load your rewards balance and vouchers.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRewards();
  }, [loadRewards]);

  const handleRedeemCoupon = async (item) => {
    setRedeemingId(item.id);
    try {
      const res = await rewardService.redeemCoupon(item.id);
      toast.success(res.message || 'Digital voucher unlocked');
      if (res.userStats) {
        updateUser(res.userStats);
      }
      await Promise.all([loadRewards(), refreshNotifications()]);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not redeem voucher.'));
    } finally {
      setRedeemingId(null);
    }
  };

  const handlePlantTree = async (data) => {
    setPlantingTree(true);
    try {
      const res = await rewardService.plantTree(data);
      toast.success(res.message || 'Tree planting contribution recorded');
      if (res.userStats) {
        updateUser(res.userStats);
      }
      await Promise.all([loadRewards(), refreshNotifications()]);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to submit tree planting contribution.'));
    } finally {
      setPlantingTree(false);
    }
  };

  const handleMarkUsed = async (transactionId) => {
    setMarkingUsedId(transactionId);
    try {
      await rewardService.markCouponUsed(transactionId);
      toast.success('Voucher marked as used');
      await loadRewards();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update voucher status.'));
    } finally {
      setMarkingUsedId(null);
    }
  };

  const handleCopyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success(`Copied code ${code}`);
      setTimeout(() => setCopiedCode(''), 2000);
    } catch {
      toast.error('Copy failed. Please copy the code manually.');
    }
  };

  const handleOpenPreview = (cert) => {
    const dataUrl = renderCertificateDataUrl({
      recipientName: user?.name || 'Citizen',
      city: user?.city || 'Bengaluru',
      certificateTitle: cert.title,
      subtitle: cert.subtitle,
      achievementLine: cert.achievementLine,
      serialNumber: cert.serialNumber
    });
    setPreviewCert({ ...cert, dataUrl });
  };

  const handleDownloadCert = (cert) => {
    downloadCertificatePng({
      recipientName: user?.name || 'Citizen',
      city: user?.city || 'Bengaluru',
      certificateTitle: cert.title,
      subtitle: cert.subtitle,
      achievementLine: cert.achievementLine,
      serialNumber: cert.serialNumber
    });
    toast.success(`Downloaded ${cert.title}`);
  };

  const summary = overview?.summary || {
    rewardPoints: user?.rewardPoints || 0,
    totalPointsEarned: user?.totalPointsEarned || 0,
    treesPlanted: user?.treesPlanted || 0,
    totalReports: 0,
    resolvedReports: 0,
    pointsRules: { onSubmit: 50, onResolved: 100, treeCost: 150 }
  };

  const catalog = overview?.catalog || [];
  const transactions = overview?.transactions || [];
  const certificates = overview?.certificates || [];
  const treeProgram = overview?.treeProgram || {
    cost: 150,
    speciesOptions: ['Honge (Pongamia)', 'Neem', 'Rain Tree', 'Peepal'],
    wardOptions: ['Lalbagh East Ward Belt', 'Cubbon Park Green Corridor']
  };

  const couponCategories = useMemo(
    () => ['All', ...Array.from(new Set(catalog.map((c) => c.category)))],
    [catalog]
  );

  const filteredCatalog = useMemo(() => {
    if (selectedCategory === 'All') return catalog;
    return catalog.filter((item) => item.category === selectedCategory);
  }, [catalog, selectedCategory]);

  const redeemedCoupons = useMemo(
    () => transactions.filter((t) => t.type === 'REDEEM_COUPON'),
    [transactions]
  );

  const plantedTrees = useMemo(
    () => transactions.filter((t) => t.type === 'PLANT_TREE'),
    [transactions]
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-44 rounded-2xl bg-gray-200 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((idx) => (
            <div key={idx} className="h-56 rounded-2xl bg-gray-200 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-4">
        <p className="text-sm font-semibold text-rose-700">{error}</p>
        <button
          type="button"
          onClick={loadRewards}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest-800 text-white text-xs font-bold hover:bg-forest-900 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Retry Loading Rewards
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Rewards Balance & Earning Rules Banner */}
      <div className="bg-forest-800 rounded-2xl p-6 sm:p-8 text-white shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              EcoPoints & Citizen Rewards
            </h2>
            <p className="text-forest-100 text-sm leading-relaxed">
              Earn <strong className="text-white">+{summary.pointsRules.onSubmit} EcoPoints</strong> each time you submit a verified issue report and{' '}
              <strong className="text-white">+{summary.pointsRules.onResolved} bonus EcoPoints</strong> when municipal teams resolve it. Redeem points for Bengaluru vouchers, plant native trees, and download civic certificates.
            </p>
          </div>

          <Link
            to="/client/submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-white text-forest-900 font-bold text-sm rounded-xl shadow-md hover:bg-forest-50 transition-colors whitespace-nowrap self-start lg:self-auto"
          >
            <PlusCircle className="w-4 h-4" />
            Report Issue (+{summary.pointsRules.onSubmit} pts)
          </Link>
        </div>

        {/* 4 Key Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-xl bg-forest-900/70 border border-forest-700 p-4">
            <p className="text-xs font-semibold text-forest-200 uppercase tracking-wider">Available Balance</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              {summary.rewardPoints} <span className="text-xs font-semibold text-forest-300">pts</span>
            </p>
          </div>
          <div className="rounded-xl bg-forest-900/70 border border-forest-700 p-4">
            <p className="text-xs font-semibold text-forest-200 uppercase tracking-wider">Lifetime Earned</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              {summary.totalPointsEarned} <span className="text-xs font-semibold text-forest-300">pts</span>
            </p>
          </div>
          <div className="rounded-xl bg-forest-900/70 border border-forest-700 p-4">
            <p className="text-xs font-semibold text-forest-200 uppercase tracking-wider">Trees Supported</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-forest-300 mt-1">
              {summary.treesPlanted}
            </p>
            <p className="text-[11px] text-forest-200 mt-0.5">
              You helped support {summary.treesPlanted} tree planting{summary.treesPlanted === 1 ? '' : 's'}
            </p>
          </div>
          <div className="rounded-xl bg-forest-900/70 border border-forest-700 p-4">
            <p className="text-xs font-semibold text-forest-200 uppercase tracking-wider">Resolved Reports</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              {summary.resolvedReports}{' '}
              <span className="text-xs font-semibold text-forest-300">/ {summary.totalReports} total</span>
            </p>
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div
        role="tablist"
        aria-label="Rewards sections"
        className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-gray-200 shadow-xs"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[140px] py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-800 ${
                isActive
                  ? 'bg-forest-800 text-white shadow-sm'
                  : 'text-gray-700 hover:bg-forest-50 hover:text-forest-800'
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: COUPONS & VOUCHERS */}
      {activeTab === 'coupons' && (
        <div className="space-y-8">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-forest-50 border border-forest-200 text-xs text-forest-900">
            <Info className="w-4 h-4 text-forest-800 flex-shrink-0 mt-0.5" />
            <p>
              <strong>Digital Coupon Showcase:</strong> These Bengaluru cafe, hotel dining, food delivery, bookshop, and local store coupons are sample digital vouchers generated for academic demonstration.
            </p>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {couponCategories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  selectedCategory === category
                    ? 'bg-forest-800 border-forest-800 text-white'
                    : 'bg-white border-gray-200 text-gray-700 hover:border-forest-400'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Available Vouchers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCatalog.map((item) => {
              const Icon = CATEGORY_ICON_MAP[item.category] || Gift;
              const canAfford = summary.rewardPoints >= item.pointsCost;
              const isBusy = redeemingId === item.id;

              return (
                <article
                  key={item.id}
                  className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-forest-300 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-10 h-10 rounded-xl bg-forest-50 border border-forest-100 text-forest-800 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-forest-800 text-white text-xs font-extrabold">
                        {item.voucherValue}
                      </span>
                    </div>

                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-forest-700">
                        {item.category}
                      </p>
                      <h3 className="text-base font-bold text-gray-900 mt-0.5">{item.title}</h3>
                      <p className="text-xs font-semibold text-gray-700 mt-1">{item.partnerName}</p>
                      <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-gray-400" />
                        {item.locality}
                      </p>
                    </div>

                    <p className="text-xs text-gray-600 leading-relaxed">{item.description}</p>
                    <p className="text-[11px] text-gray-500">{item.minOrder}</p>
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xs text-gray-500 block">Cost</span>
                      <span className="text-sm font-extrabold text-forest-900">
                        {item.pointsCost} EcoPoints
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={!canAfford || isBusy}
                      onClick={() => handleRedeemCoupon(item)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-800 ${
                        canAfford
                          ? 'bg-forest-800 hover:bg-forest-900 text-white shadow-xs'
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      {isBusy
                        ? 'Redeeming...'
                        : canAfford
                        ? 'Redeem Voucher'
                        : `Need ${item.pointsCost - summary.rewardPoints} more pts`}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* My Redeemed Coupons Wallet */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900">My Redeemed Vouchers</h3>
                <p className="text-xs text-gray-500">
                  Copy your digital voucher code to present at participating partner counters
                </p>
              </div>
              <span className="text-xs font-bold text-forest-800">
                {redeemedCoupons.length} voucher{redeemedCoupons.length === 1 ? '' : 's'}
              </span>
            </div>

            {redeemedCoupons.length === 0 ? (
              <EmptyState
                icon={Ticket}
                title="No vouchers redeemed yet"
                description="Redeem your EcoPoints for cafe, hotel dining, food delivery, bookshop, or local shopping coupons above."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {redeemedCoupons.map((coupon) => {
                  const isUsed = coupon.status === 'Used';
                  return (
                    <div
                      key={coupon._id}
                      className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                        isUsed ? 'bg-gray-50 border-gray-200 opacity-75' : 'bg-forest-50/50 border-forest-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-gray-900">{coupon.title}</p>
                          <p className="text-xs text-gray-600">{coupon.partnerName}</p>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                            isUsed ? 'bg-gray-200 text-gray-600' : 'bg-forest-800 text-white'
                          }`}
                        >
                          {coupon.status}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-dashed border-forest-300">
                        <code className="text-xs font-extrabold text-forest-900 tracking-wider">
                          {coupon.couponCode}
                        </code>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(coupon.couponCode)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-forest-800 hover:text-forest-900"
                        >
                          {copiedCode === coupon.couponCode ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-gray-500">
                        <span>
                          Valid until {coupon.expiresAt ? formatDate(coupon.expiresAt) : '30 days'}
                        </span>
                        {!isUsed && (
                          <button
                            type="button"
                            disabled={markingUsedId === coupon._id}
                            onClick={() => handleMarkUsed(coupon._id)}
                            className="font-bold text-forest-800 hover:underline disabled:opacity-50"
                          >
                            {markingUsedId === coupon._id ? 'Updating...' : 'Mark as Used'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PLANT A TREE */}
      {activeTab === 'trees' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
              <div className="w-10 h-10 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center">
                <TreePine className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Plant a Tree in Your Name</h3>
                <p className="text-xs text-gray-500">
                  Contribute {treeProgram.cost} EcoPoints per native Bengaluru sapling
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-forest-50 border border-forest-200">
              <p className="text-xs font-bold text-forest-900">
                Your Environmental Impact Statement
              </p>
              <p className="text-sm font-semibold text-forest-800 mt-1">
                You helped support {summary.treesPlanted} tree planting
                {summary.treesPlanted === 1 ? '' : 's'}.
              </p>
              <p className="text-[11px] text-gray-600 mt-1">
                This contribution also appears on your citizen profile and environmental distinction certificates.
              </p>
            </div>

            <form onSubmit={handleSubmit(handlePlantTree)} className="space-y-4">
              <div>
                <label
                  htmlFor="tree-species"
                  className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5"
                >
                  Native Tree Species
                </label>
                <select
                  id="tree-species"
                  {...register('species')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-forest-800"
                >
                  {treeProgram.speciesOptions.map((species) => (
                    <option key={species} value={species}>
                      {species}
                    </option>
                  ))}
                </select>
                {treeErrors.species && (
                  <p className="text-xs text-rose-600 mt-1">{treeErrors.species.message}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="tree-ward"
                  className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5"
                >
                  Bengaluru Planting Belt / Ward
                </label>
                <select
                  id="tree-ward"
                  {...register('ward')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-forest-800"
                >
                  {treeProgram.wardOptions.map((ward) => (
                    <option key={ward} value={ward}>
                      {ward}
                    </option>
                  ))}
                </select>
                {treeErrors.ward && (
                  <p className="text-xs text-rose-600 mt-1">{treeErrors.ward.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={plantingTree || summary.rewardPoints < treeProgram.cost}
                className="w-full py-3 px-4 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-sm shadow-sm transition-colors flex items-center justify-center gap-2 disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed"
              >
                <TreePine className="w-4 h-4" />
                {plantingTree
                  ? 'Recording Contribution...'
                  : summary.rewardPoints >= treeProgram.cost
                  ? `Sponsor 1 Sapling (${treeProgram.cost} EcoPoints)`
                  : `Need ${treeProgram.cost - summary.rewardPoints} more EcoPoints`}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900">Your Tree Planting Contributions</h3>
                <p className="text-xs text-gray-500">
                  Recorded saplings sponsored in {user?.name || 'your'} name
                </p>
              </div>
              <span className="px-3 py-1 rounded-lg bg-forest-50 text-forest-800 text-xs font-bold border border-forest-200">
                Total: {summary.treesPlanted}
              </span>
            </div>

            {plantedTrees.length === 0 ? (
              <EmptyState
                icon={TreePine}
                title="No tree plantings sponsored yet"
                description={`Use ${treeProgram.cost} EcoPoints on the left to sponsor your first native sapling in Bengaluru.`}
              />
            ) : (
              <div className="space-y-3">
                {plantedTrees.map((tree) => (
                  <div
                    key={tree._id}
                    className="p-4 rounded-xl border border-forest-200 bg-forest-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-gray-900">{tree.title}</p>
                      <p className="text-xs text-gray-600">{tree.description}</p>
                      <p className="text-[11px] text-gray-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {tree.locality} | Recorded {formatDate(tree.createdAt)}
                      </p>
                    </div>
                    <div className="text-left sm:text-right flex-shrink-0">
                      <span className="inline-block px-2.5 py-1 rounded-lg bg-white border border-forest-200 font-mono text-xs font-bold text-forest-900">
                        {tree.couponCode}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: CERTIFICATES */}
      {activeTab === 'certificates' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {certificates.map((cert) => {
            const pct = Math.min(Math.round((cert.currentValue / cert.targetValue) * 100), 100);
            return (
              <article
                key={cert.id}
                className={`bg-white rounded-2xl border p-6 shadow-xs flex flex-col justify-between gap-5 ${
                  cert.unlocked ? 'border-forest-300' : 'border-gray-200'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                        cert.unlocked
                          ? 'bg-forest-800 text-forest-200'
                          : 'bg-gray-100 text-gray-400'
                      }`}
                    >
                      {cert.unlocked ? <Award className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                        cert.unlocked
                          ? 'bg-forest-100 text-forest-900'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {cert.unlocked ? 'Unlocked' : 'In Progress'}
                    </span>
                  </div>

                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-forest-700">
                      {cert.subtitle}
                    </p>
                    <h3 className="text-base font-bold text-gray-900 mt-1">{cert.title}</h3>
                    <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
                      {cert.criteriaText}
                    </p>
                  </div>

                  {/* Progress Indicator */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-semibold text-gray-600">
                      <span>Progress</span>
                      <span>{cert.progressLabel}</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          cert.unlocked ? 'bg-forest-700' : 'bg-forest-400'
                        }`}
                        style={{ width: `${cert.unlocked ? 100 : pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {cert.unlocked ? (
                  <div className="pt-4 border-t border-gray-100 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenPreview(cert)}
                      className="flex-1 py-2 px-3 rounded-xl border border-forest-300 text-forest-900 hover:bg-forest-50 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadCert(cert)}
                      className="flex-1 py-2 px-3 rounded-xl bg-forest-800 hover:bg-forest-900 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </button>
                  </div>
                ) : (
                  <div className="pt-4 border-t border-gray-100 text-xs text-gray-500 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span>Keep reporting and resolving city issues to unlock.</span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* TAB 4: POINTS LEDGER */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-gray-900">EcoPoints Activity Ledger</h3>
            <p className="text-xs text-gray-500">
              Complete record of earned points, voucher redemptions, and tree sponsorships
            </p>
          </div>

          {transactions.length === 0 ? (
            <EmptyState
              icon={History}
              title="No EcoPoints activity yet"
              description="Submit your first environmental report to earn +50 EcoPoints."
              actionText="Report an Issue"
              actionLink="/client/submit"
            />
          ) : (
            <div className="divide-y divide-gray-100">
              {transactions.map((tx) => {
                const isCredit = tx.points > 0;
                return (
                  <div
                    key={tx._id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-gray-900">{tx.title}</p>
                      <p className="text-xs text-gray-600">{tx.description}</p>
                      <p className="text-[11px] text-gray-400">
                        {tx.category} | {formatDate(tx.createdAt)}
                        {tx.couponCode ? ` | Ref: ${tx.couponCode}` : ''}
                      </p>
                    </div>
                    <span
                      className={`text-sm font-extrabold whitespace-nowrap ${
                        isCredit ? 'text-forest-800' : 'text-amber-700'
                      }`}
                    >
                      {isCredit ? `+${tx.points}` : tx.points} pts
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Certificate Preview Modal */}
      <Modal
        isOpen={!!previewCert}
        onClose={() => setPreviewCert(null)}
        title={previewCert?.title || 'Certificate Preview'}
        maxWidth="max-w-4xl"
      >
        {previewCert && (
          <div className="space-y-4">
            <img
              src={previewCert.dataUrl}
              alt={previewCert.title}
              className="w-full h-auto rounded-xl border border-gray-200 shadow-sm"
            />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <p className="text-xs text-gray-600">
                Serial ID: <strong className="text-forest-900">{previewCert.serialNumber}</strong>
              </p>
              <button
                type="button"
                onClick={() => handleDownloadCert(previewCert)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white text-xs font-bold transition-colors"
              >
                <Download className="w-4 h-4" />
                Download Certificate PNG
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ClientRewardsPage;
