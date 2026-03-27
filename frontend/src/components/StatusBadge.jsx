import React from 'react';

const StatusBadge = ({ status }) => {
  const statusMap = {
    pending: { label: 'Pending', classes: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
    in_progress: { label: 'In Progress', classes: 'bg-blue-100 text-blue-800 border-blue-200' },
    resolved: { label: 'Resolved', classes: 'bg-green-100 text-green-800 border-green-200' },
    rejected: { label: 'Rejected', classes: 'bg-red-100 text-red-800 border-red-200' },
  };

  const config = statusMap[status] || { label: status, classes: 'bg-gray-100 text-gray-800 border-gray-200' };

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.classes}`}>
      {config.label}
    </span>
  );
};

export default StatusBadge;
