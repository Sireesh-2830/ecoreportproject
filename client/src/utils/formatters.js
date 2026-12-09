export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

export const formatDateTime = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
};

export const timeAgo = (dateString) => {
  if (!dateString) return '';
  const seconds = Math.floor((new Date() - new Date(dateString)) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + ' years ago';
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + ' months ago';
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + ' days ago';
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + ' hours ago';
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + ' minutes ago';
  return 'just now';
};

export const CATEGORIES = [
  'Garbage and Waste',
  'Water Pollution',
  'Air Pollution',
  'Damaged Roads',
  'Open Drains',
  'Water Leakage',
  'Illegal Dumping',
  'Broken Streetlights',
  'Damaged Public Property',
  'Tree Cutting',
  'Other Environmental Issues'
];

export const STATUSES = [
  'Submitted',
  'Under Review',
  'Approved',
  'In Progress',
  'Resolved',
  'Rejected'
];

export const STATUS_CONFIG = {
  Submitted: {
    label: 'Submitted',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    dot: 'bg-blue-500',
    step: 1
  },
  'Under Review': {
    label: 'Under Review',
    color: 'bg-amber-100 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
    step: 2
  },
  Approved: {
    label: 'Approved',
    color: 'bg-purple-100 text-purple-800 border-purple-200',
    dot: 'bg-purple-500',
    step: 3
  },
  'In Progress': {
    label: 'In Progress',
    color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    dot: 'bg-indigo-500',
    step: 4
  },
  Resolved: {
    label: 'Resolved',
    color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-600',
    step: 5
  },
  Rejected: {
    label: 'Rejected',
    color: 'bg-rose-100 text-rose-800 border-rose-200',
    dot: 'bg-rose-600',
    step: -1
  }
};

export const SEVERITY_CONFIG = {
  Low: {
    label: 'Low',
    color: 'bg-slate-100 text-slate-700 border-slate-200'
  },
  Medium: {
    label: 'Medium',
    color: 'bg-blue-100 text-blue-700 border-blue-200'
  },
  High: {
    label: 'High',
    color: 'bg-orange-100 text-orange-700 border-orange-200'
  },
  Critical: {
    label: 'Critical',
    color: 'bg-rose-100 text-rose-700 border-rose-200 animate-pulse'
  }
};

/**
 * Resolves full URL for an image.
 * Cloudinary/external URLs are returned as-is.
 * Relative paths (e.g. /uploads/...) are prefixed with the backend server host in production.
 */
export const getImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  const apiBase = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL)
    ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')
    : '';
  return `${apiBase}${url.startsWith('/') ? '' : '/'}${url}`;
};
