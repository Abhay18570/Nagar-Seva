import React from 'react';
import { Routes, Route } from 'react-router-dom';
import CitizenLayout from '../components/CitizenLayout';

// Lazy load pages
const HomePage = React.lazy(() => import('../pages/HomePage'));
const ReportPage = React.lazy(() => import('../pages/ReportPage'));
const BadgesPage = React.lazy(() => import('../pages/BadgesPage'));

const CitizenRoutes = () => {
  return (
    <CitizenLayout>
      <Routes>
        <Route path="/home" element={<HomePage />} />
        <Route path="/report" element={<ReportPage />} />
        <Route path="/badges" element={<BadgesPage />} />
        <Route path="/" element={<HomePage />} />
      </Routes>
    </CitizenLayout>
  );
};

export default CitizenRoutes;
