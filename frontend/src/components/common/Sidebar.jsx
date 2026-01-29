import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Building2, Briefcase, Award, BarChart3, Settings, ChevronLeft, ChevronRight, LogOut, Upload, UserCog, GraduationCap } from 'lucide-react';
import { cn } from '../../utils/helpers';
import useAuthStore from '../../context/authStore';

const menuItems = [
  { title: 'Principal', items: [
    { name: 'Tableau de bord', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Formateurs', icon: Users, path: '/trainers' }
  ]},
  { title: 'Configuration', items: [
    { name: 'Filières', icon: Building2, path: '/departments' },
    { name: 'Types de contrat', icon: Briefcase, path: '/contract-types' },
    { name: 'Compétences', icon: Award, path: '/skills' }
  ]},
  { title: 'Analyse', items: [
    { name: 'Statistiques', icon: BarChart3, path: '/statistics' }
  ]},
  { title: 'Administration', items: [
    { name: 'Utilisateurs', icon: UserCog, path: '/users', roles: ['admin'] },
    { name: 'Import/Export', icon: Upload, path: '/import-export' },
    { name: 'Paramètres', icon: Settings, path: '/settings' }
  ]}
];

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { user, logout, hasRole } = useAuthStore();

  return (
    <aside className={cn('fixed left-0 top-0 h-screen bg-dark-900 border-r border-dark-800 flex flex-col z-40 transition-all duration-300', collapsed ? 'w-20' : 'w-72')}>
      <div className="flex items-center justify-between h-16 px-4 border-b border-dark-800">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div><h1 className="font-bold text-white">Formateurs</h1><p className="text-xs text-dark-400">Université</p></div>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className="p-2 rounded-lg text-dark-400 hover:text-white hover:bg-dark-800">
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3">
        {menuItems.map((group, gi) => (
          <div key={gi} className="mb-6">
            {!collapsed && <h2 className="px-3 mb-2 text-xs font-semibold text-dark-500 uppercase">{group.title}</h2>}
            <ul className="space-y-1">
              {group.items.filter(item => !item.roles || item.roles.some(r => hasRole(r))).map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
                return (
                  <li key={item.path}>
                    <NavLink to={item.path} className={cn('flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-dark-400 hover:text-white hover:bg-dark-800', isActive && 'bg-primary-600/10 text-primary-500', collapsed && 'justify-center')} title={collapsed ? item.name : undefined}>
                      <Icon className={cn('w-5 h-5', isActive && 'text-primary-500')} />
                      {!collapsed && <span className="font-medium">{item.name}</span>}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-dark-800">
        <div className={cn('flex items-center gap-3', collapsed && 'justify-center')}>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center font-semibold text-white">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-dark-400 capitalize">{user?.role}</p>
            </div>
          )}
          <button onClick={logout} className="p-2 rounded-lg text-dark-400 hover:text-red-400 hover:bg-dark-800" title="Déconnexion">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
