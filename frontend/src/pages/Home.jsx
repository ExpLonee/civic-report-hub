import React from 'react';
import { Link } from 'react-router-dom';
import { Image, Cpu, CheckCircle } from 'lucide-react';

const Home = () => {
  return (
    <div className="flex flex-col items-center max-w-5xl mx-auto py-12 px-4 fade-in">
      <div className="text-center mb-16 max-w-3xl">
        <h1 className="text-5xl font-extrabold text-gray-900 mb-6 tracking-tight leading-tight">
          Report civic issues <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500">
            in your area faster.
          </span>
        </h1>
        <p className="text-xl text-gray-600 mb-8 leading-relaxed">
          See a broken road, overflowing garbage, or a burst water pipe? Snap a picture, add a description, and let our AI route it to the right department instantly.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/submit" className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-lg hover:shadow-indigo-500/30 flex justify-center items-center">
            Submit a Report
          </Link>
          <Link to="/login" className="bg-white text-indigo-600 border-2 border-indigo-100 px-8 py-4 rounded-xl font-bold text-lg hover:bg-indigo-50 transition-all flex justify-center items-center">
            Log In Authority
          </Link>
        </div>
      </div>

      <div className="w-full mt-8">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-12">How it works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow">
            <div className="bg-indigo-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 text-indigo-600">
              <Image className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">1. Upload Photo</h3>
            <p className="text-gray-600">Take a picture of the problem and write a brief description of the issue and location.</p>
          </div>
          
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow relative">
            <div className="hidden md:block absolute top-1/2 -right-4 w-8 border-t-2 border-dashed border-gray-300"></div>
            <div className="hidden md:block absolute top-1/2 -left-4 w-8 border-t-2 border-dashed border-gray-300"></div>
            
            <div className="bg-blue-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 text-blue-600">
              <Cpu className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">2. AI Routing</h3>
            <p className="text-gray-600">Our advanced AI reads your report and automatically assigns it to the exact correct department.</p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow">
            <div className="bg-green-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 text-green-600">
              <CheckCircle className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">3. Rapid Resolution</h3>
            <p className="text-gray-600">Authorities receive your categorized report on their dashboard, update the status, and resolve issues.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
