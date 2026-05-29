import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Role } from '../types/index';

const RequireRole: React.FC<{ role: Role; children: React.ReactNode }> = ({
  role,
  children,
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading-screen">読み込み中…</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== role) {
    return (
      <Navigate
        to={user.role === 'admin' ? '/admin/requests' : '/employee/requests'}
        replace
      />
    );
  }

  return <>{children}</>;
};

export default RequireRole;
