import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout';

const AdminDashboard = React.lazy(() => import('../pages/AdminDashboard'));
const ViewAllContractorsPage = React.lazy(() => import('../pages/ViewAllContractorsPage'));

const AdminRoutes = () => {
  return (
    <AdminLayout>
      <Routes>
        <Route path="/dashboard" element={<AdminDashboard />} />
        <Route path="/view-contractors" element={<ViewAllContractorsPage />} />
        <Route path="/" element={<AdminDashboard />} />
      </Routes>
    </AdminLayout>
  );
};

export default AdminRoutes;
