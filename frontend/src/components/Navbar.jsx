import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, LogOut, User } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <ShieldAlert className="h-6 w-6 text-indigo-600" />
              <span className="font-bold text-xl text-gray-900 tracking-tight">Civic Report Hub</span>
            </Link>
          </div>
          
          <div className="flex items-center gap-4">
            {!user ? (
              <>
                <Link to="/login" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">Log In</Link>
                <Link to="/register" className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-sm">
                  Sign Up
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-4 sm:gap-6">
                <div className="hidden sm:flex items-center gap-2 text-sm text-gray-600">
                  <User className="h-4 w-4" />
                  <span className="font-medium truncate max-w-[120px]">{user.name}</span>
                  <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs uppercase tracking-wider">
                    {user.role}
                  </span>
                </div>
                
                {user.role === 'citizen' && (
                  <Link to="/dashboard" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">
                    Dashboard
                  </Link>
                )}
                {user.role === 'authority' && (
                  <Link to="/authority" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">
                    Authority Dashboard
                  </Link>
                )}
                {user.role === 'superadmin' && (
                  <Link to="/admin" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">
                    Admin Panel
                  </Link>
                )}
                
                <button 
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-gray-500 hover:text-red-600 transition-colors ml-4 border-l border-gray-200 pl-4"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
