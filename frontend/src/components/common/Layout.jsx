import React, { useEffect } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import useAuthStore from '../../context/authStore';

const Layout = () => {
  const { isAuthenticated, restoreSession } = useAuthStore();

  useEffect(() => { restoreSession(); }, [restoreSession]);

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-dark-900">
      <Sidebar />
      <main className="lg:ml-72 transition-all duration-300">
        <Header />
        <div className="p-6"><Outlet /></div>
      </main>
    </div>
  );
};

export default Layout;
