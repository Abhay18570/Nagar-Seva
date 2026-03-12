import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { IssueProvider } from './context/IssueContext';
import { ThemeProvider } from './context/ThemeContext';
import CitizenLogin from './pages/CitizenLogin';
import CitizenRegistration from './pages/CitizenRegistration';
import AdminLogin from './pages/AdminLogin';

// Lazy load pages for better performance
const CitizenRoutes = React.lazy(() => import('./routes/CitizenRoutes'));
const AdminRoutes = React.lazy(() => import('./routes/AdminRoutes'));

// Protected Route Component
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-16 h-16 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={requireAdmin ? "/admin-login" : "/"} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/citizen/home" replace />;
  }

  if (!requireAdmin && isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <IssueProvider>
          <BrowserRouter>
            <React.Suspense
              fallback={
                <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary to-accent">
                  <div className="text-center text-white">
                    <div className="animate-spin w-20 h-20 border-4 border-white border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-2xl font-bold">Loading...</p>
                  </div>
                </div>
              }
            >
              <Routes>
                <Route path="/" element={<CitizenLogin />} />
                <Route path="/citizen-register" element={<CitizenRegistration />} />
                <Route path="/admin-login" element={<AdminLogin />} />
                
                <Route
                  path="/citizen/*"
                  element={
                    <ProtectedRoute>
                      <CitizenRoutes />
                    </ProtectedRoute>
                  }
                />
                
                <Route
                  path="/admin/*"
                  element={
                    <ProtectedRoute requireAdmin>
                      <AdminRoutes />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </React.Suspense>
          </BrowserRouter>
        </IssueProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
