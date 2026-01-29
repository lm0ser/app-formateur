import React from 'react';
import { useLocation } from 'react-router-dom';
import { Search, Bell } from 'lucide-react';
import useAuthStore from '../../context/authStore';

const titles = {
  '/dashboard': 'Tableau de bord',
  '/trainers': 'Formateurs',
  '/departments': 'Filières',
  '/contract-types': 'Types de contrat',
  '/skills': 'Compétences',
  '/statistics': 'Statistiques',
  '/users': 'Utilisateurs',
  '/import-export': 'Import / Export',
  '/settings': 'Paramètres'
};

const Header = () => {
  const location = useLocation();
  const { user } = useAuthStore();
  const title = titles[location.pathname] || 'Gestion Formateurs';

  return (
    <header className="sticky top-0 z-30 bg-dark-900/80 backdrop-blur-xl border-b border-dark-800">
      <div className="flex items-center justify-between h-16 px-6">
        <div>
          <h1 className="text-xl font-semibold text-white">{title}</h1>
          <p className="text-sm text-dark-400">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <div className="hidden md:flex flex-1 max-w-xl mx-8">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
            <input type="text" placeholder="Rechercher..." className="w-full pl-10 pr-4 py-2 bg-dark-800 border border-dark-700 rounded-lg text-white placeholder-dark-400 focus:outline-none focus:border-primary-500" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="relative p-2 rounded-lg text-dark-400 hover:text-white hover:bg-dark-800">
            <Bell className="w-5 h-5" /><span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </button>
          <div className="hidden sm:flex items-center gap-3 pl-3 border-l border-dark-700">
            <div className="text-right">
              <p className="text-sm font-medium text-white">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-dark-400 capitalize">{user?.role}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center font-semibold text-white">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
