import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminAuthProvider, useAdminAuth } from './hooks/useAdminAuth';
import { LoginPage } from './pages/LoginPage';
import { MasterPortal } from './pages/master/MasterPortal';
import { PrefeituraPortal } from './pages/prefeitura/PrefeituraPortal';
import { ComerciantePortal } from './pages/comerciante/ComerciantePortal';

const ProtectedPortal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAdminAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

export const AdminRoutes: React.FC = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route
      path="/master/*"
      element={
        <ProtectedPortal>
          <MasterPortal />
        </ProtectedPortal>
      }
    />
    <Route
      path="/prefeitura/*"
      element={
        <ProtectedPortal>
          <PrefeituraPortal />
        </ProtectedPortal>
      }
    />
    <Route
      path="/comerciante/*"
      element={
        <ProtectedPortal>
          <ComerciantePortal />
        </ProtectedPortal>
      }
    />
    <Route path="*" element={<Navigate to="/login" replace />} />
  </Routes>
);

export const App: React.FC = () => (
  <AdminAuthProvider>
    <BrowserRouter basename={import.meta.env.PROD ? '/admin' : '/'}>
      <AdminRoutes />
    </BrowserRouter>
  </AdminAuthProvider>
);

export default App;
