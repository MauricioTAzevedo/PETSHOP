import React from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('petcare_token');
  const user = JSON.parse(localStorage.getItem('petcare_user') || 'null');

  if (!token || !user || user.role !== 'profissional') {
    return <Navigate to="/profissional/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
