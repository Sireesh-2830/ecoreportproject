import React from 'react';
import { SEVERITY_CONFIG } from '../../utils/formatters';

const SeverityBadge = ({ severity, className = '' }) => {
  const config = SEVERITY_CONFIG[severity] || {
    label: severity || 'Medium',
    color: 'bg-gray-100 text-gray-700 border-gray-200'
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${config.color} ${className}`}
    >
      {config.label}
    </span>
  );
};

export default SeverityBadge;
