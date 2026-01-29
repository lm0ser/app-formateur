import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Building2, Users, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { departmentsApi } from '../services/api';
import { Card, Button, Input, Badge, EmptyState, Skeleton } from '../components/common';
import Modal, { ConfirmModal } from '../components/common/Modal';
import { cn, formatNumber, formatHours } from '../utils/helpers';
import useAuthStore from '../context/authStore';

const DepartmentsPage = () => {
  const queryClient = useQueryClient();
  const { hasRole } = useAuthStore();
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ open: false, item: null });

  const { data: departments, isLoading } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentsApi.getAll().then(res => res.data.data)
  });

  const createMutation = useMutation({
    mutationFn: (data) => selected ? departmentsApi.update(selected.id, data) : departmentsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['departments']);
      toast.success(selected ? 'Filière modifiée' : 'Filière créée');
      setShowForm(false);
      setSelected(null);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Erreur')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => departmentsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['departments']);
      toast.success('Filière supprimée');
      setDeleteModal({ open: false, item: null });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Erreur')
  });

  const canEdit = hasRole(['admin']);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Filières</h1>
          <p className="text-dark-400 mt-1">{departments?.length || 0} filière(s)</p>
        </div>
        {canEdit && (
          <Button variant="primary" icon={Plus} onClick={() => { setSelected(null); setShowForm(true); }}>
            Ajouter
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <Card key={i} className="p-6"><Skeleton className="h-32" /></Card>)}
        </div>
      ) : !departments?.length ? (
        <EmptyState icon={Building2} title="Aucune filière" description="Créez votre première filière" 
          action={canEdit && <Button variant="primary" icon={Plus} onClick={() => setShowForm(true)}>Ajouter</Button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map((dept) => (
            <Card key={dept.id} hover className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${dept.color}20` }}>
                    <Building2 className="w-6 h-6" style={{ color: dept.color }} />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold">{dept.name}</h3>
                    <p className="text-dark-400 text-sm">{dept.code}</p>
                  </div>
                </div>
                {canEdit && (
                  <div className="flex gap-1">
                    <button onClick={() => { setSelected(dept); setShowForm(true); }} className="p-2 rounded-lg text-dark-400 hover:text-white hover:bg-dark-700">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={() => setDeleteModal({ open: true, item: dept })} className="p-2 rounded-lg text-dark-400 hover:text-red-400 hover:bg-dark-700">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {dept.faculty && <p className="text-dark-400 text-sm mb-4">{dept.faculty}</p>}

              <div className="space-y-2 pt-4 border-t border-dark-700">
                {dept.headName && (
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="w-4 h-4 text-dark-400" />
                    <span className="text-dark-300">{dept.headName}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-dark-400" />
                  <span className="text-dark-300">Budget: {formatNumber(dept.budgetAllocated)} €</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={showForm} onClose={() => { setShowForm(false); setSelected(null); }} title={selected ? 'Modifier la filière' : 'Nouvelle filière'}>
        <DepartmentForm department={selected} onSubmit={(data) => createMutation.mutate(data)} onCancel={() => { setShowForm(false); setSelected(null); }} isLoading={createMutation.isPending} />
      </Modal>

      <ConfirmModal isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false, item: null })} onConfirm={() => deleteMutation.mutate(deleteModal.item?.id)}
        title="Supprimer la filière" message={`Supprimer "${deleteModal.item?.name}" ?`} isLoading={deleteMutation.isPending} />
    </div>
  );
};

const DepartmentForm = ({ department, onSubmit, onCancel, isLoading }) => {
  const [form, setForm] = useState({
    code: department?.code || '',
    name: department?.name || '',
    faculty: department?.faculty || '',
    headName: department?.headName || '',
    headEmail: department?.headEmail || '',
    budgetAllocated: department?.budgetAllocated || '',
    color: department?.color || '#6366F1'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.code || !form.name) return toast.error('Code et nom requis');
    onSubmit({ ...form, budgetAllocated: form.budgetAllocated ? parseFloat(form.budgetAllocated) : 0 });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input label="Code *" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="INFO" />
        <Input label="Nom *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Informatique" />
      </div>
      <Input label="Faculté" value={form.faculty} onChange={(e) => setForm({ ...form, faculty: e.target.value })} placeholder="Sciences et Technologies" />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Responsable" value={form.headName} onChange={(e) => setForm({ ...form, headName: e.target.value })} />
        <Input label="Email responsable" type="email" value={form.headEmail} onChange={(e) => setForm({ ...form, headEmail: e.target.value })} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Budget (€)" type="number" value={form.budgetAllocated} onChange={(e) => setForm({ ...form, budgetAllocated: e.target.value })} />
        <div>
          <label className="block text-sm font-medium text-dark-300 mb-1.5">Couleur</label>
          <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="w-full h-10 rounded-lg cursor-pointer" />
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-4 border-t border-dark-700">
        <Button type="button" variant="ghost" onClick={onCancel}>Annuler</Button>
        <Button type="submit" variant="primary" isLoading={isLoading}>{department ? 'Modifier' : 'Créer'}</Button>
      </div>
    </form>
  );
};

export default DepartmentsPage;
