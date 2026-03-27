import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import StatusBadge from '../components/StatusBadge';

const SuperAdminPanel = () => {
  const [activeTab, setActiveTab] = useState('reports');
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [authFormData, setAuthFormData] = useState({ name: '', email: '', password: '', department: 'roads' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const parts = await Promise.all([
        api.get('/admin/reports'),
        api.get('/admin/users')
      ]);
      setReports(parts[0].data);
      setUsers(parts[1].data);
    } catch(err) {
      toast.error("Failed to fetch admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateAuth = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/users/create-authority', authFormData);
      toast.success("Authority created successfully");
      setAuthFormData({ name: '', email: '', password: '', department: 'roads' });
      fetchData();
    } catch(err) {
      toast.error(err.response?.data?.error || "Failed to create authority");
    }
  };

  const handleCategoryOverride = async (id, newCategory) => {
    try {
      await api.patch(`/admin/reports/${id}/category`, { category: newCategory });
      toast.success("Category overridden");
      fetchData();
    } catch(err) {
      toast.error("Failed to override");
    }
  };

  if (loading) return <div className="text-center py-12 text-gray-500">Loading admin panel...</div>;

  const total = reports.length;
  const pending = reports.filter(r => r.status === 'pending').length;
  const resolved = reports.filter(r => r.status === 'resolved').length;

  return (
    <div className="max-w-6xl mx-auto fade-in">
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-gray-500 font-medium text-sm">Total Reports</p>
            <h3 className="text-3xl font-bold text-gray-900">{total}</h3>
          </div>
        </div>
        <div className="bg-yellow-50 p-6 rounded-xl shadow-sm border border-yellow-100 flex items-center justify-between">
          <div>
            <p className="text-yellow-800 font-medium text-sm">Pending</p>
            <h3 className="text-3xl font-bold text-yellow-900">{pending}</h3>
          </div>
        </div>
        <div className="bg-green-50 p-6 rounded-xl shadow-sm border border-green-100 flex items-center justify-between">
          <div>
            <p className="text-green-800 font-medium text-sm">Resolved</p>
            <h3 className="text-3xl font-bold text-green-900">{resolved}</h3>
          </div>
        </div>
      </div>

      <div className="bg-white shadow-sm border border-gray-200 rounded-xl overflow-hidden mb-8">
        <div className="flex border-b border-gray-200">
          <button 
            onClick={() => setActiveTab('reports')}
            className={`flex-1 py-4 font-bold text-sm tracking-wide transition-colors ${activeTab==='reports' ? 'bg-indigo-50 text-indigo-700 border-b-2 border-indigo-600' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            ALL REPORTS
          </button>
          <button 
            onClick={() => setActiveTab('users')}
            className={`flex-1 py-4 font-bold text-sm tracking-wide transition-colors ${activeTab==='users' ? 'bg-indigo-50 text-indigo-700 border-b-2 border-indigo-600' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            USERS LIST
          </button>
          <button 
            onClick={() => setActiveTab('create')}
            className={`flex-1 py-4 font-bold text-sm tracking-wide transition-colors ${activeTab==='create' ? 'bg-indigo-50 text-indigo-700 border-b-2 border-indigo-600' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            CREATE AUTHORITY
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'reports' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-gray-50 text-gray-600 border-b border-gray-200 text-xs uppercase font-semibold">
                  <tr>
                    <th className="p-3">ID</th>
                    <th className="p-3">Title</th>
                    <th className="p-3">Category (Override)</th>
                    <th className="p-3">Confidence</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {reports.map(r => (
                    <tr key={r.id} className="hover:bg-gray-50">
                      <td className="p-3">#{r.id}</td>
                      <td className="p-3 max-w-xs truncate">{r.title}</td>
                      <td className="p-3">
                        <select 
                          value={r.category}
                          onChange={(e) => handleCategoryOverride(r.id, e.target.value)}
                          className="border border-gray-300 rounded text-xs p-1 bg-white focus:ring-1 focus:ring-indigo-500 outline-none"
                        >
                          <option value="roads">Roads</option>
                          <option value="water">Water</option>
                          <option value="electricity">Electricity</option>
                          <option value="sanitation">Sanitation</option>
                          <option value="other">Other</option>
                        </select>
                      </td>
                      <td className="p-3">{(r.ai_confidence * 100).toFixed(0)}%</td>
                      <td className="p-3"><StatusBadge status={r.status} /></td>
                      <td className="p-3 text-gray-500">{new Date(r.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-gray-50 text-gray-600 border-b border-gray-200 text-xs uppercase font-semibold">
                  <tr>
                    <th className="p-3">ID</th>
                    <th className="p-3">Name</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Department</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="p-3">#{u.id}</td>
                      <td className="p-3 font-medium text-gray-900">{u.name}</td>
                      <td className="p-3 text-gray-500">{u.email}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                          u.role === 'superadmin' ? 'bg-purple-100 text-purple-700' :
                          u.role === 'authority' ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3 text-gray-500">{u.department || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'create' && (
            <div className="max-w-md mx-auto py-4">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Create New Authority Account</h2>
              <form onSubmit={handleCreateAuth} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input type="text" required value={authFormData.name} onChange={(e) => setAuthFormData({...authFormData, name: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" required value={authFormData.email} onChange={(e) => setAuthFormData({...authFormData, email: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                  <input type="password" required value={authFormData.password} onChange={(e) => setAuthFormData({...authFormData, password: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                  <select value={authFormData.department} onChange={(e) => setAuthFormData({...authFormData, department: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                    <option value="roads">Roads</option>
                    <option value="water">Water</option>
                    <option value="electricity">Electricity</option>
                    <option value="sanitation">Sanitation</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <button type="submit" className="w-full bg-indigo-600 text-white p-3 rounded-lg font-bold hover:bg-indigo-700 mt-2">
                  Create Authority User
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SuperAdminPanel;
