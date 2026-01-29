import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { User, Lock, Bell, Palette, Shield, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { Card, Button, Input } from '../components/common';
import useAuthStore from '../context/authStore';
import { cn } from '../utils/helpers';

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', label: 'Profil', icon: User },
    { id: 'security', label: 'Sécurité', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Apparence', icon: Palette }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Paramètres</h1>
        <p className="text-dark-400 mt-1">Gérez votre compte et vos préférences</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <Card className="lg:w-64 p-2">
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left',
                    activeTab === tab.id
                      ? 'bg-primary-600/10 text-primary-500'
                      : 'text-dark-400 hover:text-white hover:bg-dark-700'
                  )}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </Card>

        {/* Content */}
        <div className="flex-1">
          {activeTab === 'profile' && <ProfileSettings />}
          {activeTab === 'security' && <SecuritySettings />}
          {activeTab === 'notifications' && <NotificationSettings />}
          {activeTab === 'appearance' && <AppearanceSettings />}
        </div>
      </div>
    </div>
  );
};

const ProfileSettings = () => {
  const { user } = useAuthStore();
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || ''
  });

  const mutation = useMutation({
    mutationFn: (data) => api.put('/auth/profile', data),
    onSuccess: () => toast.success('Profil mis à jour'),
    onError: () => toast.error('Erreur lors de la mise à jour')
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate(form);
  };

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold text-white mb-6">Informations du profil</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex items-center gap-6 mb-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center text-2xl font-bold text-white">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div>
            <h3 className="text-white font-medium">{user?.firstName} {user?.lastName}</h3>
            <p className="text-dark-400">{user?.email}</p>
            <p className="text-dark-500 text-sm capitalize mt-1">Rôle: {user?.role}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Prénom" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
          <Input label="Nom" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
        </div>

        <Input label="Email" value={user?.email || ''} disabled />

        <div className="flex justify-end">
          <Button type="submit" variant="primary" icon={Save} isLoading={mutation.isPending}>
            Enregistrer
          </Button>
        </div>
      </form>
    </Card>
  );
};

const SecuritySettings = () => {
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const mutation = useMutation({
    mutationFn: (data) => api.put('/auth/password', data),
    onSuccess: () => {
      toast.success('Mot de passe modifié');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Erreur')
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      return toast.error('Les mots de passe ne correspondent pas');
    }
    if (form.newPassword.length < 6) {
      return toast.error('Le mot de passe doit faire au moins 6 caractères');
    }
    mutation.mutate({ currentPassword: form.currentPassword, newPassword: form.newPassword });
  };

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold text-white mb-6">Changer le mot de passe</h2>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <Input
          label="Mot de passe actuel"
          type="password"
          value={form.currentPassword}
          onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
        />
        <Input
          label="Nouveau mot de passe"
          type="password"
          value={form.newPassword}
          onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
        />
        <Input
          label="Confirmer le nouveau mot de passe"
          type="password"
          value={form.confirmPassword}
          onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
        />
        <div className="flex justify-end pt-4">
          <Button type="submit" variant="primary" icon={Lock} isLoading={mutation.isPending}>
            Changer le mot de passe
          </Button>
        </div>
      </form>
    </Card>
  );
};

const NotificationSettings = () => {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    contractAlerts: true,
    weeklyReport: false
  });

  const handleToggle = (key) => {
    setSettings({ ...settings, [key]: !settings[key] });
    toast.success('Paramètre mis à jour');
  };

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold text-white mb-6">Préférences de notification</h2>
      <div className="space-y-4">
        <NotificationToggle
          label="Notifications par email"
          description="Recevoir des notifications par email"
          checked={settings.emailNotifications}
          onChange={() => handleToggle('emailNotifications')}
        />
        <NotificationToggle
          label="Alertes de contrat"
          description="Être alerté des contrats arrivant à expiration"
          checked={settings.contractAlerts}
          onChange={() => handleToggle('contractAlerts')}
        />
        <NotificationToggle
          label="Rapport hebdomadaire"
          description="Recevoir un résumé hebdomadaire par email"
          checked={settings.weeklyReport}
          onChange={() => handleToggle('weeklyReport')}
        />
      </div>
    </Card>
  );
};

const NotificationToggle = ({ label, description, checked, onChange }) => (
  <div className="flex items-center justify-between p-4 bg-dark-700/50 rounded-lg">
    <div>
      <h3 className="text-white font-medium">{label}</h3>
      <p className="text-dark-400 text-sm">{description}</p>
    </div>
    <button
      onClick={onChange}
      className={cn(
        'relative w-12 h-6 rounded-full transition-colors',
        checked ? 'bg-primary-600' : 'bg-dark-600'
      )}
    >
      <span
        className={cn(
          'absolute top-1 w-4 h-4 bg-white rounded-full transition-transform',
          checked ? 'translate-x-7' : 'translate-x-1'
        )}
      />
    </button>
  </div>
);

const AppearanceSettings = () => {
  const [theme, setTheme] = useState('dark');

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold text-white mb-6">Apparence</h2>
      <div className="space-y-6">
        <div>
          <h3 className="text-white font-medium mb-3">Thème</h3>
          <div className="grid grid-cols-2 gap-4 max-w-md">
            <button
              onClick={() => setTheme('dark')}
              className={cn(
                'p-4 rounded-lg border-2 transition-colors',
                theme === 'dark' ? 'border-primary-500 bg-dark-700' : 'border-dark-700 hover:border-dark-600'
              )}
            >
              <div className="w-full h-20 bg-dark-900 rounded mb-2" />
              <p className="text-white text-sm">Sombre</p>
            </button>
            <button
              onClick={() => { setTheme('light'); toast.info('Le thème clair sera disponible prochainement'); }}
              className={cn(
                'p-4 rounded-lg border-2 transition-colors',
                theme === 'light' ? 'border-primary-500 bg-dark-700' : 'border-dark-700 hover:border-dark-600'
              )}
            >
              <div className="w-full h-20 bg-gray-200 rounded mb-2" />
              <p className="text-white text-sm">Clair</p>
            </button>
          </div>
        </div>

        <div className="p-4 bg-dark-700/50 rounded-lg">
          <p className="text-dark-400 text-sm">
            D'autres options de personnalisation seront disponibles prochainement.
          </p>
        </div>
      </div>
    </Card>
  );
};

export default SettingsPage;
