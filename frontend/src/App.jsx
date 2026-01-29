import React, { useEffect, Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './context/authStore';
import Layout from './components/common/Layout';
import { Spinner } from './components/common';

// Lazy load pages
const LoginPage = lazy(() => import('./pages/LoginPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const TrainersPage = lazy(() => import('./pages/TrainersPage'));
const DepartmentsPage = lazy(() => import('./pages/DepartmentsPage'));
const ContractTypesPage = lazy(() => import('./pages/ContractTypesPage'));
const SkillsPage = lazy(() => import('./pages/SkillsPage'));
const StatisticsPage = lazy(() => import('./pages/StatisticsPage'));
const UsersPage = lazy(() => import('./pages/UsersPage'));
const ImportExportPage = lazy(() => import('./pages/ImportExportPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-dark-900">
    <Spinner size="xl" />
  </div>
);

const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, hasRole } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && !roles.some(role => hasRole(role))) return <Navigate to="/dashboard" replace />;
  return children;
};

function App() {
  const { restoreSession } = useAuthStore();
  useEffect(() => { restoreSession(); }, [restoreSession]);

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="trainers" element={<TrainersPage />} />
          <Route path="departments" element={<DepartmentsPage />} />
          <Route path="contract-types" element={<ContractTypesPage />} />
          <Route path="skills" element={<SkillsPage />} />
          <Route path="statistics" element={<StatisticsPage />} />
          <Route path="users" element={
            <ProtectedRoute roles={['admin']}>
              <UsersPage />
            </ProtectedRoute>
          } />
          <Route path="import-export" element={<ImportExportPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
