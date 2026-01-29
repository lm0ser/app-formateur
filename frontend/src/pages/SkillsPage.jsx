import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Award, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { skillsApi } from '../services/api';
import { Card, Button, Input, Select, Badge, EmptyState, Skeleton } from '../components/common';
import Modal, { ConfirmModal } from '../components/common/Modal';
import useAuthStore from '../context/authStore';

const SkillsPage = () => {
  const queryClient = useQueryClient();
  const { hasRole } = useAuthStore();
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ open: false, item: null });
  const [filterCategory, setFilterCategory] = useState('');

  const { data: skills, isLoading } = useQuery({
    queryKey: ['skills'],
    queryFn: () => skillsApi.getAll().then(res => res.data.data)
  });

  const { data: categories } = useQuery({
    queryKey: ['skill-categories'],
    queryFn: () => skillsApi.getCategories().then(res => res.data.data)
  });

  const createMutation = useMutation({
    mutationFn: (data) => selected ? skillsApi.update(selected.id, data) : skillsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['skills']);
      queryClient.invalidateQueries(['skill-categories']);
      toast.success(selected ? 'Compétence modifiée' : 'Compétence créée');
      setShowForm(false);
      setSelected(null);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Erreur')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => skillsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['skills']);
      toast.success('Compétence supprimée');
      setDeleteModal({ open: false, item: null });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Erreur')
  });

  const canEdit = hasRole(['admin', 'manager']);

  const filteredSkills = filterCategory 
    ? skills?.filter(s => s.category === filterCategory) 
    : skills;

  const groupedSkills = filteredSkills?.reduce((acc, skill) => {
    const cat = skill.category || 'Autre';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Compétences</h1>
          <p className="text-dark-400 mt-1">{skills?.length || 0} compétence(s)</p>
        </div>
        <div className="flex items-center gap-3">
          <Select 
            value={filterCategory} 
            onChange={(e) => setFilterCategory(e.target.value)} 
            options={(categories || []).map(c => ({ value: c, label: c }))} 
            placeholder="Toutes les catégories" 
          />
          {canEdit && (
            <Button variant="primary" icon={Plus} onClick={() => { setSelected(null); setShowForm(true); }}>
              Ajouter
            </Button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <Card key={i} className="p-6"><Skeleton className="h-24" /></Card>)}
        </div>
      ) : !filteredSkills?.length ? (
        <EmptyState icon={Award} title="Aucune compétence" description="Créez votre première compétence"
          action={canEdit && <Button variant="primary" icon={Plus} onClick={() => setShowForm(true)}>Ajouter</Button>} />
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedSkills || {}).map(([category, categorySkills]) => (
            <div key={category}>
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-primary-500" />
                {category}
                <Badge variant="neutral">{categorySkills.length}</Badge>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {categorySkills.map((skill) => (
                  <Card key={skill.id} hover className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${skill.color}20` }}>
                          <Award className="w-5 h-5" style={{ color: skill.color }} />
                        </div>
                        <div>
                          <h3 className="text-white font-medium">{skill.name}</h3>
                          {skill.description && <p className="text-dark-400 text-xs truncate max-w-[150px]">{skill.description}</p>}
                        </div>
                      </div>
                      {canEdit && (
                        <div className="flex gap-1">
                          <button onClick={() => { setSelected(skill); setShowForm(true); }} className="p-1.5 rounded text-dark-400 hover:text-white hover:bg-dark-700">
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => setDeleteModal({ open: true, item: skill })} className="p-1.5 rounded text-dark-400 hover:text-red-400 hover:bg-dark-700">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showForm} onClose={() => { setShowForm(false); setSelected(null); }} title={selected ? 'Modifier la compétence' : 'Nouvelle compétence'}>
        <SkillForm skill={selected} categories={categories || []} onSubmit={(data) => createMutation.mutate(data)} onCancel={() => { setShowForm(false); setSelected(null); }} isLoading={createMutation.isPending} />
      </Modal>

      <ConfirmModal isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false, item: null })} onConfirm={() => deleteMutation.mutate(deleteModal.item?.id)}
        title="Supprimer la compétence" message={`Supprimer "${deleteModal.item?.name}" ?`} isLoading={deleteMutation.isPending} />
    </div>
  );
};

const SkillForm = ({ skill, categories, onSubmit, onCancel, isLoading }) => {
  const [form, setForm] = useState({
    name: skill?.name || '',
    category: skill?.category || '',
    description: skill?.description || '',
    color: skill?.color || '#8B5CF6'
  });
  const [newCategory, setNewCategory] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name) return toast.error('Nom requis');
    const category = newCategory || form.category;
    onSubmit({ ...form, category });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Nom *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="JavaScript" />
      <div className="grid grid-cols-2 gap-4">
        <Select label="Catégorie" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} 
          options={categories.map(c => ({ value: c, label: c }))} placeholder="Sélectionner..." />
        <Input label="Ou nouvelle catégorie" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="DevOps" />
      </div>
      <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description..." />
      <div>
        <label className="block text-sm font-medium text-dark-300 mb-1.5">Couleur</label>
        <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="w-full h-10 rounded-lg cursor-pointer" />
      </div>
      <div className="flex justify-end gap-3 pt-4 border-t border-dark-700">
        <Button type="button" variant="ghost" onClick={onCancel}>Annuler</Button>
        <Button type="submit" variant="primary" isLoading={isLoading}>{skill ? 'Modifier' : 'Créer'}</Button>
      </div>
    </form>
  );
};

export default SkillsPage;
