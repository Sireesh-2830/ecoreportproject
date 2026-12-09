import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Camera,
  Upload,
  X,
  MapPin,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Image as ImageIcon
} from 'lucide-react';
import { reportService } from '../../services/reportService';
import { useAuth } from '../../hooks/useAuth';
import LocationPickerMap from '../../components/map/LocationPickerMap';
import { CATEGORIES } from '../../utils/formatters';
import { getErrorMessage, applyServerFieldErrors } from '../../utils/errorHandler';
import toast from 'react-hot-toast';

const SEVERITY_OPTIONS = ['Low', 'Medium', 'High', 'Critical'];

const reportFormSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(150, 'Title cannot exceed 150 characters'),
  description: z.string().min(15, 'Please provide a detailed description (at least 15 characters)'),
  category: z.string().min(1, 'Please select an issue category'),
  city: z.string().min(2, 'City is required'),
  locality: z.string().min(2, 'Area or locality is required'),
  address: z.string().optional(),
  observedAt: z.string().optional(),
  severity: z.enum(['Low', 'Medium', 'High', 'Critical']).default('Medium')
});

const SubmitReportPage = () => {
  const { user, updateUser, refreshNotifications } = useAuth();
  const navigate = useNavigate();

  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageError, setImageError] = useState('');
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(reportFormSchema),
    defaultValues: {
      title: '',
      description: '',
      category: 'Garbage and Waste',
      city: user?.city || 'Bengaluru',
      locality: '',
      address: '',
      observedAt: new Date().toISOString().slice(0, 16),
      severity: 'Medium'
    }
  });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setImageError('Only JPG, JPEG, PNG, and WEBP image files are allowed.');
      setSelectedFile(null);
      setImagePreview(null);
      return;
    }

    // Validate size (5MB = 5 * 1024 * 1024 bytes)
    if (file.size > 5 * 1024 * 1024) {
      setImageError('File size exceeds the 5MB limit. Please upload a smaller image.');
      setSelectedFile(null);
      setImagePreview(null);
      return;
    }

    setImageError('');
    setSelectedFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setImagePreview(null);
    setImageError('');
  };

  const handleLocationChange = (lat, lng) => {
    setLatitude(lat);
    setLongitude(lng);
  };

  const onSubmit = async (formData) => {
    if (!selectedFile) {
      setImageError('A photograph of the issue is required.');
      toast.error('Please upload a photograph of the issue.');
      return;
    }

    setIsSubmitting(true);
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('category', formData.category);
      data.append('city', formData.city);
      data.append('locality', formData.locality);
      if (formData.address) data.append('address', formData.address);
      if (latitude) data.append('latitude', latitude.toString());
      if (longitude) data.append('longitude', longitude.toString());
      if (formData.observedAt) data.append('observedAt', formData.observedAt);
      data.append('severity', formData.severity);
      data.append('image', selectedFile);

      const res = await reportService.createReport(data);
      if (typeof res.rewardPoints === 'number') {
        updateUser({
          rewardPoints: res.rewardPoints,
          totalPointsEarned: (user?.totalPointsEarned || 0) + (res.pointsAwarded || 50)
        });
      }
      refreshNotifications();
      toast.success(res.message || 'Report submitted! You earned +50 EcoPoints.');
      navigate(`/reports/${res.report.reportId || res.report._id}`);
    } catch (err) {
      applyServerFieldErrors(err, setError);
      const msg = getErrorMessage(err, 'Failed to submit issue report. Please check all fields.');
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Report a City Problem</h2>
        <p className="text-sm text-gray-500 mt-1">
          Provide accurate details and a clear photograph to help municipal teams investigate and resolve the issue quickly.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Step 1: Photograph Upload */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-forest-800 flex items-center justify-center font-bold text-xs">
              1
            </div>
            <h3 className="text-base font-bold text-gray-900">Upload Issue Photograph</h3>
            <span className="text-rose-500 font-bold">*</span>
          </div>

          <p className="text-xs text-gray-500">
            Accepted formats: <strong>JPG, JPEG, PNG, WEBP</strong> up to <strong>5MB</strong>.
          </p>

          {imagePreview ? (
            <div className="relative rounded-2xl overflow-hidden border border-gray-200 bg-gray-50 max-h-80 flex items-center justify-center">
              <img
                src={imagePreview}
                alt="Selected issue preview"
                className="w-full h-full object-cover max-h-80"
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute top-3 right-3 p-2 bg-rose-600/90 hover:bg-rose-700 text-white rounded-xl shadow-lg transition-colors flex items-center gap-1 text-xs font-bold"
              >
                <X className="w-4 h-4" />
                Remove / Change
              </button>
            </div>
          ) : (
            <label className="border-2 border-dashed border-gray-300 hover:border-forest-800 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-gray-50/50 hover:bg-emerald-50/20 group">
              <div className="w-14 h-14 rounded-2xl bg-white border border-gray-200 group-hover:border-emerald-300 flex items-center justify-center mb-3 shadow-xs">
                <Camera className="w-7 h-7 text-forest-800" />
              </div>
              <span className="text-sm font-bold text-gray-900 group-hover:text-forest-800">
                Click to browse photo from device
              </span>
              <span className="text-xs text-gray-400 mt-1">or drag and drop photograph here</span>
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          )}

          {imageError && (
            <p className="text-xs font-semibold text-rose-600 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              {imageError}
            </p>
          )}
        </div>

        {/* Step 2: Issue Details */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-forest-800 flex items-center justify-center font-bold text-xs">
              2
            </div>
            <h3 className="text-base font-bold text-gray-900">Issue Details</h3>
          </div>

          {/* Issue Title */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Issue Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              {...register('title')}
              placeholder="e.g. Overflowing garbage dumpsters spilling onto pedestrian sidewalk"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-forest-800 transition-all ${
                errors.title ? 'border-rose-400 bg-rose-50/30' : 'border-gray-200'
              }`}
            />
            {errors.title && <p className="text-xs text-rose-600 mt-1">{errors.title.message}</p>}
          </div>

          {/* Category & Severity Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Issue Category <span className="text-rose-500">*</span>
              </label>
              <select
                {...register('category')}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800 bg-white"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Severity Level
              </label>
              <select
                {...register('severity')}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800 bg-white"
              >
                {SEVERITY_OPTIONS.map((sev) => (
                  <option key={sev} value={sev}>
                    {sev} Priority
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Issue Description */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Detailed Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              {...register('description')}
              placeholder="Describe the nature of the issue, smell, scope, hazard to vehicles/pedestrians, and any relevant details..."
              className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-forest-800 transition-all ${
                errors.description ? 'border-rose-400 bg-rose-50/30' : 'border-gray-200'
              }`}
            />
            {errors.description && (
              <p className="text-xs text-rose-600 mt-1">{errors.description.message}</p>
            )}
          </div>

          {/* Observed Date & Time */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Date & Time Observed
            </label>
            <div className="relative max-w-xs">
              <Calendar className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="datetime-local"
                {...register('observedAt')}
                className="w-full pl-11 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
            </div>
          </div>
        </div>

        {/* Step 3: Location Details & Interactive Map */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-forest-800 flex items-center justify-center font-bold text-xs">
              3
            </div>
            <h3 className="text-base font-bold text-gray-900">Location & Geotagging</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                City <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                {...register('city')}
                placeholder="e.g. Bengaluru"
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-forest-800 ${
                  errors.city ? 'border-rose-400 bg-rose-50/30' : 'border-gray-200'
                }`}
              />
              {errors.city && <p className="text-xs text-rose-600 mt-1">{errors.city.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Area or Locality <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                {...register('locality')}
                placeholder="e.g. Indiranagar, Koramangala"
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-forest-800 ${
                  errors.locality ? 'border-rose-400 bg-rose-50/30' : 'border-gray-200'
                }`}
              />
              {errors.locality && (
                <p className="text-xs text-rose-600 mt-1">{errors.locality.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Full Street Address or Landmark <span className="text-gray-400 font-normal lowercase">(optional)</span>
            </label>
            <input
              type="text"
              {...register('address')}
              placeholder="e.g. Opposite St. Mark High School, near bus stop #14"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
          </div>

          {/* Interactive Map Picker */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Interactive Map Pinpoint <span className="text-gray-400 font-normal lowercase">(drag or click pin)</span>
            </label>
            <LocationPickerMap
              latitude={latitude}
              longitude={longitude}
              onLocationChange={handleLocationChange}
              height="300px"
            />
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/client/overview')}
            className="w-full sm:w-auto px-6 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-8 py-3 bg-forest-800 hover:bg-forest-900 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Uploading & Submitting Report...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-300" />
                <span>Submit Issue Report</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SubmitReportPage;
