import React, { useEffect, useState, useContext } from 'react';
import api from '../api/axios';
import ReportCard from '../components/ReportCard';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';

const AuthorityDashboard = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const { user } = useContext(AuthContext);

  const fetchReports = async () => {
    try {
      const res = await api.get('/authority/reports');
      setReports(res.data);
    } catch (err) {
      toast.error("Failed to fetch reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleUpdateStatus = async (id, newStatus, authorityNote) => {
    try {
      await api.patch(`/authority/reports/${id}/status`, { status: newStatus, authority_note: authorityNote });
      toast.success("Status updated!");
      fetchReports();
    } catch (err) {
      toast.error(err.response?.data?.error || "Update failed");
    }
  };

  const filteredReports = reports.filter(r => filter === 'All' || r.status === filter.toLowerCase());

  const pendingCount = reports.filter(r => r.status === 'pending').length;

  if (loading) return <div className="text-center py-12 text-gray-500">Loading authority dashboard...</div>;

  return (
    <div className="fade-in">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome, {user.name}</h1>
          <p className="text-gray-500 font-medium uppercase tracking-wider text-sm mt-1">{user.department} Department</p>
        </div>
        <div className="bg-orange-50 text-orange-700 border border-orange-200 px-4 py-2 rounded-lg font-bold flex flex-col items-center">
          <span className="text-2xl">{pendingCount}</span>
          <span className="text-xs uppercase tracking-wider">Pending</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-xl font-bold text-gray-900">Department Reports</h2>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-1 flex gap-1">
          {['All', 'Pending', 'In_progress', 'Resolved', 'Rejected'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                filter === f ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {filteredReports.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
          <h3 className="text-lg font-medium text-gray-900 mb-2">No reports found</h3>
          <p className="text-gray-500">There are currently no reports matching this filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReports.map(report => (
            <ReportCard 
              key={report.id} 
              report={report} 
              authorities={true} 
              onUpdateStatus={handleUpdateStatus} 
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default AuthorityDashboard;
