import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, UserCog, Mail, Shield, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { usersApi } from '../services/api';
import { Card, Button, Input, Select, Badge, Avatar, EmptyState, Skeleton } from '../components/common';
import Modal, { ConfirmModal } from '../components/common/Modal';
import { getInitials, formatDate } from '../utils/helpers';
import useAuthStore from '../context/authStore';

const UsersPage = () => {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuthStore();
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ open: false, item: null });

  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => usersApi.getAll().then(res => res.data.data)
  });

  const createMutation = useMutation({
    mutationFn: (data) => selected ? usersApi.update(selected.id, data) : usersApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['users']);
      toast.success(selected ? 'Utilisateur modifié' : 'Utilisateur créé');
      setShowForm(false);
      setSelected(null);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Erreur')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => usersApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['users']);
      toast.success('Utilisateur supprimé');
      setDeleteModal({ open: false, item: null });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Erreur')
  });

  const getRoleBadge = (role) => {
    const variants = { admin: 'danger', manager: 'info', viewer: 'neutral' };
    const labels = { admin: 'Admin', manager: 'Manager', viewer: 'Viewer' };
    return <Badge variant={variants[role]}>{labels[role]}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Utilisateurs</h1>
          <p className="text-dark-400 mt-1">{users?.length || 0} utilisateur(s)</p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => { setSelected(null); setShowForm(true); }}>
          Ajouter
        </Button>
      </div>

      {isLoading ? (
        <Card className="p-6"><Skeleton className="h-64" /></Card>
      ) : !users?.length ? (
        <EmptyState icon={UserCog} title="Aucun utilisateur" description="Créez votre premier utilisateur"
          action={<Button variant="primary" icon={Plus} onClick={() => setShowForm(true)}>Ajouter</Button>} />
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full">
            <thead className="bg-dark-800">
              <tr>
                <th className="text-left py-4 px-6 text-dark-400 font-medium">Utilisateur</th>
                <th className="text-left py-4 px-6 text-dark-400 font-medium">Email</th>
                <th className="text-left py-4 px-6 text-dark-400 font-medium">Rôle</th>
                <th className="text-left py-4 px-6 text-dark-400 font-medium">Statut</th>
                <th className="text-left py-4 px-6 text-dark-400 font-medium">Dernière connexion</th>
                <th className="text-right py-4 px-6 text-dark-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t border-dark-700 hover:bg-dark-800/50">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <Avatar initials={getInitials(user.firstName, user.lastName)} size="md" />
                      <div>
                        <p className="text-white font-medium">{user.firstName} {user.lastName}</p>
                        <p className="text-dark-400 text-sm capitalize">{user.authType}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2 text-dark-300">
                      <Mail className="w-4 h-4 text-dark-400" />
                      {user.email}
                    </div>
                  </td>
                  <td className="py-4 px-6">{getRoleBadge(user.role)}</td>
                  <td className="py-4 px-6">
                    {user.isActive ? (
                      <div className="flex items-center gap-1 text-green-400">
                        <CheckCircle className="w-4 h-4" /> Actif
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-red-400">
                        <XCircle className="w-4 h-4" /> Inactif
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-6 text-dark-400">
                    {user.lastLogin ? formatDate(user.lastLogin, 'dd/MM/yyyy HH:mm') : 'Jamais'}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => { setSelected(user); setShowForm(true); }} className="p-2 rounded-lg text-dark-400 hover:text-white hover:bg-dark-700">
                        <Edit className="w-4 h-4" />
                      </button>
                      {user.id !== currentUser?.id && (
                        <button onClick={() => setDeleteModal({ open: true, item: user })} className="p-2 rounded-lg text-dark-400 hover:text-red-400 hover:bg-dark-700">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal isOpen={showForm} onClose={() => { setShowForm(false); setSelected(null); }} title={selected ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}>
        <UserForm user={selected} onSubmit={(data) => createMutation.mutate(data)} onCancel={() => { setShowForm(false); setSelected(null); }} isLoading={createMutation.isPending} />
      </Modal>

      <ConfirmModal isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false, item: null })} onConfirm={() => deleteMutation.mutate(deleteModal.item?.id)}
        title="Supprimer l'utilisateur" message={`Supprimer "${deleteModal.item?.firstName} ${deleteModal.item?.lastName}" ?`} isLoading={deleteMutation.isPending} />
    </div>
  );
};

const UserForm = ({ user, onSubmit, onCancel, isLoading }) => {
  const [form, setForm] = useState({
    email: user?.email || '',
    password: '',
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    role: user?.role || 'viewer',
    isActive: user?.isActive !== false
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.email || !form.firstName || !form.lastName) return toast.error('Champs requis manquants');
    if (!user && !form.password) return toast.error('Mot de passe requis');
    
    const data = { ...form };
    if (!data.password) delete data.password;
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input label="Prénom *" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
        <Input label="Nom *" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
      </div>
      <Input label="Email *" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <Input label={user ? 'Nouveau mot de passe' : 'Mot de passe *'} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} 
        placeholder={user ? 'Laisser vide pour ne pas changer' : ''} />
      <div className="grid grid-cols-2 gap-4">
        <Select label="Rôle" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} 
          options={[{ value: 'admin', label: 'Administrateur' }, { value: 'manager', label: 'Manager' }, { value: 'viewer', label: 'Viewer' }]} />
        <div>
          <label className="block text-sm font-medium text-dark-300 mb-1.5">Statut</label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} 
              className="w-4 h-4 rounded border-dark-600 bg-dark-800 text-primary-600" />
            <span className="text-dark-300">Compte actif</span>
          </label>
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-4 border-t border-dark-700">
        <Button type="button" variant="ghost" onClick={onCancel}>Annuler</Button>
        <Button type="submit" variant="primary" isLoading={isLoading}>{user ? 'Modifier' : 'Créer'}</Button>
      </div>
    </form>
  );
};

export default UsersPage;
