import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import EmployeeRequests from './pages/EmployeeRequests';
import AdminRequests from './pages/AdminRequests';
import Login from './pages/Login';
import Sidebar from './components/Sidebar';
import RequireRole from './components/RequireRole';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useCurrentUser } from './hooks/useCurrentUser';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading-screen">読み込み中…</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/*" element={user ? <AuthenticatedApp /> : <Navigate to="/login" replace />} />
    </Routes>
  );
}

function AuthenticatedApp() {
  const { user } = useAuth();
  const { currentUser, loading } = useCurrentUser();

  if (loading) {
    return <div className="loading-screen">読み込み中…</div>;
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content" id="main-content">
        <Routes>
          <Route
            path="/employee/requests"
            element={
              <RequireRole role="employee">
                <EmployeeRequests />
              </RequireRole>
            }
          />
          <Route
            path="/admin/requests"
            element={
              <RequireRole role="admin">
                <AdminRequests />
              </RequireRole>
            }
          />
          <Route
            path="/"
            element={
              <Navigate
                to={user?.role === 'admin' ? '/admin/requests' : '/employee/requests'}
                replace
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
