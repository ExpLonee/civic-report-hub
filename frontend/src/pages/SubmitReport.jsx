import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { UploadCloud, CheckCircle } from 'lucide-react';

const SubmitReport = () => {
  const [formData, setFormData] = useState({ title: '', description: '', location_text: '' });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const navigate = useNavigate();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        return toast.error("Image size must be less than 5MB");
      }
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.description.length < 20) {
      return toast.error("Description must be at least 20 characters long");
    }

    const data = new FormData();
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('location_text', formData.location_text);
    if (image) data.append('image', image);

    setLoading(true);
    const loadingToast = toast.loading("AI is classifying your report...");
    
    try {
      const res = await api.post('/reports', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.dismiss(loadingToast);
      toast.success("Report submitted successfully");
      setSuccessData(res.data);
    } catch (err) {
      toast.dismiss(loadingToast);
      toast.error(err.response?.data?.error || "Failed to submit report");
    } finally {
      setLoading(false);
    }
  };

  if (successData) {
    return (
      <div className="max-w-2xl mx-auto mt-8 bg-white rounded-2xl shadow-sm border border-green-100 overflow-hidden fade-in text-center p-10">
        <div className="bg-green-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="h-10 w-10 text-green-600" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Report Successfully Submitted</h2>
        <p className="text-gray-600 mb-8">Thank you for helping improve our community!</p>
        
        <div className="bg-gray-50 rounded-xl p-6 text-left mb-8 border border-gray-100">
          <h3 className="text-sm uppercase tracking-wider font-bold text-gray-500 mb-4">AI Analysis Results</h3>
          <div className="flex justify-between items-center mb-4">
            <span className="text-gray-700 font-medium">Assigned Department:</span>
            <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-semibold uppercase">{successData.category}</span>
          </div>
          <div className="flex justify-between items-center mb-4">
            <span className="text-gray-700 font-medium">Confidence Score:</span>
            <span className="text-gray-900 font-bold">{(successData.ai_confidence * 100).toFixed(0)}%</span>
          </div>
          <div>
            <span className="text-gray-700 font-medium block mb-1">Reasoning:</span>
            <p className="text-gray-600 italic bg-white p-3 rounded border border-gray-200 text-sm">"{successData.ai_reasoning}"</p>
          </div>
        </div>
        
        <button 
          onClick={() => navigate('/dashboard')}
          className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 transition-colors w-full sm:w-auto"
        >
          View My Reports
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Submit a Report</h1>
        <p className="text-gray-600">Please provide details about the issue. Our AI will automatically categorize it and alert the correct department.</p>
      </div>

      <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4 mb-8 text-sm text-indigo-800">
        <strong>Note:</strong> You don't need to select a category. Anthropic's AI will automatically classify your report based on the text and image you provide!
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Issue Title</label>
          <input 
            type="text" required placeholder="e.g. Large pothole on Main Street"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})}
          />
        </div>
        
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
          <p className="text-xs text-gray-500 mb-2">Be descriptive. The more details you provide, the better the AI can categorize it. (Min 20 characters)</p>
          <textarea 
            required rows="4" placeholder="Describe the problem in detail..."
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})}
          />
        </div>
        
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Location</label>
          <input 
            type="text" required placeholder="e.g. Near Gandhipuram bus stop, Coimbatore"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            value={formData.location_text} onChange={(e) => setFormData({...formData, location_text: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Photo (Optional)</label>
          <p className="text-xs text-gray-500 mb-2">Uploading a photo helps authorities assess the situation quickly.</p>
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
            <div className="space-y-1 text-center">
              {imagePreview ? (
                <div className="mb-4 relative">
                  <img src={imagePreview} alt="Preview" className="mx-auto h-48 rounded object-cover" />
                  <button 
                    type="button" 
                    onClick={() => {setImage(null); setImagePreview(null);}}
                    className="absolute top-2 right-2 bg-white rounded-full p-1 text-red-500 shadow-sm font-bold"
                  >
                    X
                  </button>
                </div>
              ) : (
                <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
              )}
              <div className="flex text-sm justify-center text-gray-600">
                <label className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500 px-2 py-1">
                  <span>Upload a file</span>
                  <input type="file" className="sr-only" accept="image/jpeg, image/png, image/webp" onChange={handleImageChange} />
                </label>
              </div>
              <p className="text-xs text-gray-500">PNG, JPG, WEBP up to 5MB</p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <button 
            disabled={loading}
            type="submit" 
            className="w-full bg-indigo-600 text-white p-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-colors disabled:opacity-70 shadow-sm"
          >
            {loading ? 'Processing with AI...' : 'Submit Report'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SubmitReport;
