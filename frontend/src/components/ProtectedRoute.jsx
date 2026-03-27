import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return <div className="text-center py-10 text-gray-500">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    switch (user.role) {
      case 'citizen': return <Navigate to="/dashboard" replace />;
      case 'authority': return <Navigate to="/authority" replace />;
      case 'superadmin': return <Navigate to="/admin" replace />;
      default: return <Navigate to="/" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
