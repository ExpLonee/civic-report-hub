import React, { useState } from 'react';
import { MapPin, Calendar, CheckCircle2, ChevronDown, ChevronUp, Image as ImageIcon } from 'lucide-react';
import StatusBadge from './StatusBadge';

const ReportCard = ({ report, authorities = false, onUpdateStatus, onAssign, users = [] }) => {
  const [expanded, setExpanded] = useState(false);
  const [status, setStatus] = useState(report.status);
  const [note, setNote] = useState('');

  const handleStatusUpdate = () => {
    if (onUpdateStatus) {
      onUpdateStatus(report.id, status, note);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200 fade-in flex flex-col h-full">
      {report.image_url ? (
        <div className="h-48 w-full bg-gray-100 relative group overflow-hidden">
          <img 
            src={`http://localhost:3001${report.image_url}`} 
            alt="Report" 
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={(e) => { e.target.onerror = null; e.target.src = 'https://via.placeholder.com/400x200?text=No+Image'; }}
          />
        </div>
      ) : (
        <div className="h-48 w-full bg-gray-50 flex flex-col items-center justify-center text-gray-400 border-b border-gray-100">
          <ImageIcon className="h-8 w-8 mb-2 opacity-30" />
          <span className="text-sm">No photo uploaded</span>
        </div>
      )}

      <div className="p-5 flex-grow flex flex-col">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-lg font-semibold text-gray-900 line-clamp-1 pr-2">{report.title}</h3>
          <StatusBadge status={report.status} />
        </div>

        <div className="space-y-2 mb-4 text-sm text-gray-600 flex-grow">
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 mt-0.5 text-gray-400 shrink-0" />
            <span className="line-clamp-2">{report.location_text}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-400 shrink-0" />
            <span>{new Date(report.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="bg-indigo-50/50 rounded-lg p-4 mb-4 space-y-3 border border-indigo-100/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-800">
              {report.category}
            </span>
            <span className="text-xs font-medium bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-md">
              AI Classified
            </span>
          </div>
          <p className="text-sm text-gray-700 font-medium">Confidence: {(report.ai_confidence * 100).toFixed(0)}%</p>
          <button 
            onClick={() => setExpanded(!expanded)} 
            className="text-indigo-600 text-xs font-medium flex items-center gap-1 hover:text-indigo-800 transition-colors"
          >
            {expanded ? 'Hide Details' : 'Show Report Details'}
            {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
          
          {expanded && (
            <div className="mt-2 text-sm text-gray-600 border-t border-indigo-100 pt-3 animate-in fade-in slide-in-from-top-2">
              <span className="font-semibold text-gray-700 block mb-1">Description:</span>
              <p className="mb-3 line-clamp-3">{report.description}</p>
              
              <span className="font-semibold text-gray-700 block mb-1">AI Reasoning:</span>
              <p className="italic mb-3">{report.ai_reasoning}</p>
              
              {report.authority_note && (
                <div className="mt-3 pt-3 border-t border-indigo-100">
                  <span className="font-semibold text-gray-700 block mb-1">Authority Note:</span>
                  <p className="text-sm text-gray-600">{report.authority_note}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {authorities && (
          <div className="mt-auto space-y-3 pt-4 border-t border-gray-100">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Update Status</label>
              <div className="flex gap-2">
                <select 
                  value={status} 
                  onChange={(e) => setStatus(e.target.value)}
                  className="block w-full text-sm border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 bg-gray-50 p-2 border"
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
            
            <div className="animate-in fade-in slide-in-from-top-2">
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Status Note (Required on update)</label>
              <textarea 
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Why was this updated?"
                className="block w-full text-sm border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 bg-gray-50 p-2 border mb-2"
                rows="2"
              />
              <button 
                onClick={handleStatusUpdate}
                disabled={status === report.status && report.authority_note === note}
                className="w-full flex justify-center items-center gap-2 bg-indigo-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="h-4 w-4" /> Save Status
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportCard;
