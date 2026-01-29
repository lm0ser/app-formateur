import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, Search, Download, MoreVertical, Eye, Edit, Trash2, Mail, Phone, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { trainersApi, contractTypesApi, departmentsApi, dataApi } from '../services/api';
import { Card, Button, Input, Select, Badge, Avatar, ProgressBar, EmptyState, Skeleton } from '../components/common';
import Modal, { ConfirmModal } from '../components/common/Modal';
import TrainerForm from '../components/trainers/TrainerForm';
import { cn, formatCurrency, formatHours, getStatusColor, getStatusLabel, getInitials, downloadBlob } from '../utils/helpers';
import useAuthStore from '../context/authStore';

const TrainersPage = () => {
  const queryClient = useQueryClient();
  const { hasRole } = useAuthStore();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ status: '', contractTypeId: '' });
  const [showForm, setShowForm] = useState(false);
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ open: false, trainer: null });

  const { data, isLoading } = useQuery({
    queryKey: ['trainers', page, search, filters],
    queryFn: () => trainersApi.getAll({ page, limit: 12, search, ...filters }).then(res => res.data.data)
  });

  const { data: contractTypes } = useQuery({ queryKey: ['contract-types'], queryFn: () => contractTypesApi.getAll().then(res => res.data.data) });
  const { data: departments } = useQuery({ queryKey: ['departments'], queryFn: () => departmentsApi.getAll().then(res => res.data.data) });

  const deleteMutation = useMutation({
    mutationFn: (id) => trainersApi.delete(id),
    onSuccess: () => { queryClient.invalidateQueries(['trainers']); toast.success('Formateur supprimé'); setDeleteModal({ open: false, trainer: null }); },
    onError: (err) => toast.error(err.response?.data?.message || 'Erreur')
  });

  const handleExport = async () => {
    try {
      const response = await dataApi.exportTrainers();
      downloadBlob(response.data, `formateurs_${new Date().toISOString().split('T')[0]}.csv`);
      toast.success('Export réussi');
    } catch { toast.error('Erreur export'); }
  };

  const canEdit = hasRole(['admin', 'manager']);
  const trainers = data?.trainers || [];
  const pagination = data?.pagination || { total: 0, totalPages: 1 };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-white">Formateurs</h1><p className="text-dark-400 mt-1">{pagination.total} formateur(s)</p></div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" icon={Download} onClick={handleExport}>Exporter</Button>
          {canEdit && <Button variant="primary" icon={Plus} onClick={() => { setSelectedTrainer(null); setShowForm(true); }}>Ajouter</Button>}
        </div>
      </div>

      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1"><Input placeholder="Rechercher..." icon={Search} value={search} onChange={(e) => setSearch(e.target.value)} /></div>
          <Select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} options={[{ value: 'ACTIVE', label: 'Actif' }, { value: 'INACTIVE', label: 'Inactif' }, { value: 'PENDING', label: 'En attente' }]} placeholder="Statut" />
          <Select value={filters.contractTypeId} onChange={(e) => setFilters({ ...filters, contractTypeId: e.target.value })} options={(contractTypes || []).map(ct => ({ value: ct.id, label: ct.name }))} placeholder="Contrat" />
        </div>
      </Card>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{[...Array(6)].map((_, i) => <Card key={i} className="p-6"><Skeleton className="h-48" /></Card>)}</div>
      ) : trainers.length === 0 ? (
        <EmptyState title="Aucun formateur" description="Ajoutez votre premier formateur" action={canEdit && <Button variant="primary" icon={Plus} onClick={() => setShowForm(true)}>Ajouter</Button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trainers.map((trainer) => <TrainerCard key={trainer.id} trainer={trainer} onEdit={() => { setSelectedTrainer(trainer); setShowForm(true); }} onDelete={() => setDeleteModal({ open: true, trainer })} canEdit={canEdit} />)}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="ghost" icon={ChevronLeft} disabled={page === 1} onClick={() => setPage(p => p - 1)} />
          <span className="text-dark-400 px-4">Page {page} / {pagination.totalPages}</span>
          <Button variant="ghost" icon={ChevronRight} disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)} />
        </div>
      )}

      <Modal isOpen={showForm} onClose={() => { setShowForm(false); setSelectedTrainer(null); }} title={selectedTrainer ? 'Modifier' : 'Nouveau formateur'} size="lg">
        <TrainerForm trainer={selectedTrainer} contractTypes={contractTypes || []} departments={departments || []} onSuccess={() => { setShowForm(false); setSelectedTrainer(null); queryClient.invalidateQueries(['trainers']); }} onCancel={() => { setShowForm(false); setSelectedTrainer(null); }} />
      </Modal>

      <ConfirmModal isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false, trainer: null })} onConfirm={() => deleteMutation.mutate(deleteModal.trainer?.id)} title="Supprimer" message={`Supprimer ${deleteModal.trainer?.firstName} ${deleteModal.trainer?.lastName} ?`} confirmText="Supprimer" isLoading={deleteMutation.isPending} />
    </div>
  );
};

const TrainerCard = ({ trainer, onEdit, onDelete, canEdit }) => {
  const [showMenu, setShowMenu] = useState(false);
  const pct = trainer.totalHoursAllocated > 0 ? Math.round((trainer.hoursUsed / trainer.totalHoursAllocated) * 100) : 0;

  return (
    <Card hover className="p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-4">
          <Avatar src={trainer.photo ? `/uploads/${trainer.photo}` : null} initials={getInitials(trainer.firstName, trainer.lastName)} size="lg" />
          <div>
            <Link to={`/trainers/${trainer.id}`} className="text-white font-semibold hover:text-primary-400">{trainer.firstName} {trainer.lastName}</Link>
            {trainer.title && <p className="text-dark-400 text-sm">{trainer.title}</p>}
          </div>
        </div>
        {canEdit && (
          <div className="relative">
            <button onClick={() => setShowMenu(!showMenu)} className="p-2 rounded-lg text-dark-400 hover:text-white hover:bg-dark-700"><MoreVertical className="w-5 h-5" /></button>
            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-dark-800 border border-dark-700 rounded-lg shadow-xl z-10">
                <Link to={`/trainers/${trainer.id}`} className="flex items-center gap-2 px-4 py-2 text-dark-300 hover:text-white hover:bg-dark-700"><Eye className="w-4 h-4" /> Voir</Link>
                <button onClick={() => { onEdit(); setShowMenu(false); }} className="w-full flex items-center gap-2 px-4 py-2 text-dark-300 hover:text-white hover:bg-dark-700"><Edit className="w-4 h-4" /> Modifier</button>
                <button onClick={() => { onDelete(); setShowMenu(false); }} className="w-full flex items-center gap-2 px-4 py-2 text-red-400 hover:text-red-300 hover:bg-dark-700"><Trash2 className="w-4 h-4" /> Supprimer</button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-dark-400 text-sm"><Mail className="w-4 h-4" /><span className="truncate">{trainer.email}</span></div>
        {trainer.phone && <div className="flex items-center gap-2 text-dark-400 text-sm"><Phone className="w-4 h-4" />{trainer.phone}</div>}
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <Badge className={getStatusColor(trainer.status)}>{getStatusLabel(trainer.status)}</Badge>
        {trainer.contractType && <Badge style={{ backgroundColor: `${trainer.contractType.color}20`, color: trainer.contractType.color, borderColor: `${trainer.contractType.color}50` }}>{trainer.contractType.code}</Badge>}
      </div>

      <div className="pt-4 border-t border-dark-700">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-sm"><Clock className="w-4 h-4 text-dark-400" /><span className="text-dark-300">{formatHours(trainer.hoursUsed)} / {formatHours(trainer.totalHoursAllocated)}</span></div>
          <span className="text-sm font-medium text-white">{pct}%</span>
        </div>
        <ProgressBar value={pct} max={100} />
      </div>

      {trainer.hourlyRate && <div className="mt-4 text-sm text-dark-400">Taux: <span className="text-white font-medium">{formatCurrency(trainer.hourlyRate)}/h</span></div>}
    </Card>
  );
};

export default TrainersPage;
