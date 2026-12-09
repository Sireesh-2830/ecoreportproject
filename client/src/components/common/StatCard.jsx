import React from 'react';

const StatCard = ({ title, value, icon: Icon, changeText, trend = 'neutral', color = 'emerald' }) => {
  const colorStyles = {
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    forest: 'bg-green-50 text-forest-800 border-green-200',
    blue: 'bg-blue-50 text-blue-700 border-blue-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    rose: 'bg-rose-50 text-rose-700 border-rose-100',
    purple: 'bg-purple-50 text-purple-700 border-purple-100'
  };

  const currentStyle = colorStyles[color] || colorStyles.emerald;

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{title}</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">{value !== undefined ? value : '—'}</h3>
          {changeText && (
            <p className="text-xs text-gray-500 mt-1.5 flex items-center gap-1">
              {changeText}
            </p>
          )}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl border ${currentStyle}`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
