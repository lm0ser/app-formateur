import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Briefcase, Clock, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';
import { contractTypesApi } from '../services/api';
import { Card, Button, Input, Badge, EmptyState, Skeleton } from '../components/common';
import Modal, { ConfirmModal } from '../components/common/Modal';
import { formatCurrency, formatHours } from '../utils/helpers';
import useAuthStore from '../context/authStore';

const ContractTypesPage = () => {
  const queryClient = useQueryClient();
  const { hasRole } = useAuthStore();
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ open: false, item: null });

  const { data: types, isLoading } = useQuery({
    queryKey: ['contract-types'],
    queryFn: () => contractTypesApi.getAll().then(res => res.data.data)
  });

  const createMutation = useMutation({
    mutationFn: (data) => selected ? contractTypesApi.update(selected.id, data) : contractTypesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['contract-types']);
      toast.success(selected ? 'Type modifié' : 'Type créé');
      setShowForm(false);
      setSelected(null);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Erreur')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => contractTypesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['contract-types']);
      toast.success('Type supprimé');
      setDeleteModal({ open: false, item: null });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Erreur')
  });

  const canEdit = hasRole(['admin']);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Types de contrat</h1>
          <p className="text-dark-400 mt-1">{types?.length || 0} type(s)</p>
        </div>
        {canEdit && (
          <Button variant="primary" icon={Plus} onClick={() => { setSelected(null); setShowForm(true); }}>
            Ajouter
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(5)].map((_, i) => <Card key={i} className="p-6"><Skeleton className="h-32" /></Card>)}
        </div>
      ) : !types?.length ? (
        <EmptyState icon={Briefcase} title="Aucun type de contrat" description="Créez votre premier type"
          action={canEdit && <Button variant="primary" icon={Plus} onClick={() => setShowForm(true)}>Ajouter</Button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {types.map((type) => (
            <Card key={type.id} hover className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${type.color}20` }}>
                    <Briefcase className="w-6 h-6" style={{ color: type.color }} />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold">{type.name}</h3>
                    <Badge style={{ backgroundColor: `${type.color}20`, color: type.color, borderColor: `${type.color}50` }}>{type.code}</Badge>
                  </div>
                </div>
                {canEdit && (
                  <div className="flex gap-1">
                    <button onClick={() => { setSelected(type); setShowForm(true); }} className="p-2 rounded-lg text-dark-400 hover:text-white hover:bg-dark-700">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={() => setDeleteModal({ open: true, item: type })} className="p-2 rounded-lg text-dark-400 hover:text-red-400 hover:bg-dark-700">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {type.description && <p className="text-dark-400 text-sm mb-4">{type.description}</p>}

              <div className="space-y-2 pt-4 border-t border-dark-700">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-dark-400">
                    <Clock className="w-4 h-4" />
                    <span>Heures max</span>
                  </div>
                  <span className="text-white font-medium">{type.maxHoursAllowed ? formatHours(type.maxHoursAllowed) : 'Illimité'}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-dark-400">
                    <DollarSign className="w-4 h-4" />
                    <span>Taux par défaut</span>
                  </div>
                  <span className="text-white font-medium">{type.defaultHourlyRate ? `${formatCurrency(type.defaultHourlyRate)}/h` : '-'}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={showForm} onClose={() => { setShowForm(false); setSelected(null); }} title={selected ? 'Modifier le type' : 'Nouveau type'}>
        <ContractTypeForm type={selected} onSubmit={(data) => createMutation.mutate(data)} onCancel={() => { setShowForm(false); setSelected(null); }} isLoading={createMutation.isPending} />
      </Modal>

      <ConfirmModal isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false, item: null })} onConfirm={() => deleteMutation.mutate(deleteModal.item?.id)}
        title="Supprimer le type" message={`Supprimer "${deleteModal.item?.name}" ?`} isLoading={deleteMutation.isPending} />
    </div>
  );
};

const ContractTypeForm = ({ type, onSubmit, onCancel, isLoading }) => {
  const [form, setForm] = useState({
    code: type?.code || '',
    name: type?.name || '',
    description: type?.description || '',
    maxHoursAllowed: type?.maxHoursAllowed || '',
    defaultHourlyRate: type?.defaultHourlyRate || '',
    color: type?.color || '#3B82F6'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.code || !form.name) return toast.error('Code et nom requis');
    onSubmit({
      ...form,
      maxHoursAllowed: form.maxHoursAllowed ? parseInt(form.maxHoursAllowed) : null,
      defaultHourlyRate: form.defaultHourlyRate ? parseFloat(form.defaultHourlyRate) : null
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input label="Code *" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="CDDU" />
        <Input label="Nom *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="CDDU" />
      </div>
      <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Contrat à Durée Déterminée d'Usage" />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Heures max autorisées" type="number" value={form.maxHoursAllowed} onChange={(e) => setForm({ ...form, maxHoursAllowed: e.target.value })} placeholder="700" />
        <Input label="Taux horaire par défaut (€)" type="number" step="0.01" value={form.defaultHourlyRate} onChange={(e) => setForm({ ...form, defaultHourlyRate: e.target.value })} placeholder="50.00" />
      </div>
      <div>
        <label className="block text-sm font-medium text-dark-300 mb-1.5">Couleur</label>
        <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="w-full h-10 rounded-lg cursor-pointer" />
      </div>
      <div className="flex justify-end gap-3 pt-4 border-t border-dark-700">
        <Button type="button" variant="ghost" onClick={onCancel}>Annuler</Button>
        <Button type="submit" variant="primary" isLoading={isLoading}>{type ? 'Modifier' : 'Créer'}</Button>
      </div>
    </form>
  );
};

export default ContractTypesPage;
