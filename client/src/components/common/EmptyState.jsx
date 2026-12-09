import React from 'react';
import { AlertCircle } from 'lucide-react';

const EmptyState = ({
  icon: Icon = AlertCircle,
  title = 'No records found',
  description = 'There are no items to display matching your criteria.',
  actionText,
  onAction
}) => {
  return (
    <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center flex flex-col items-center justify-center my-6">
      <div className="w-16 h-16 rounded-full bg-emerald-50 text-forest-800 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      <p className="text-sm text-gray-500 max-w-sm mt-1">{description}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 bg-forest-800 hover:bg-forest-900 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
