import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { trainersApi } from '../../services/api';
import { Button, Input, Select, Textarea } from '../common';

const schema = z.object({
  firstName: z.string().min(1, 'Prénom requis'),
  lastName: z.string().min(1, 'Nom requis'),
  email: z.string().email('Email invalide'),
  phone: z.string().optional(),
  city: z.string().optional(),
  postalCode: z.string().optional(),
  title: z.string().optional(),
  contractTypeId: z.string().optional(),
  hourlyRate: z.string().optional(),
  totalHoursAllocated: z.string().optional(),
  status: z.string().optional(),
  notes: z.string().optional()
});

const TrainerForm = ({ trainer, contractTypes, onSuccess, onCancel }) => {
  const isEdit = !!trainer;
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: trainer?.firstName || '',
      lastName: trainer?.lastName || '',
      email: trainer?.email || '',
      phone: trainer?.phone || '',
      city: trainer?.city || '',
      postalCode: trainer?.postalCode || '',
      title: trainer?.title || '',
      contractTypeId: trainer?.contractTypeId || '',
      hourlyRate: trainer?.hourlyRate?.toString() || '',
      totalHoursAllocated: trainer?.totalHoursAllocated?.toString() || '',
      status: trainer?.status || 'ACTIVE',
      notes: trainer?.notes || ''
    }
  });

  const mutation = useMutation({
    mutationFn: (data) => {
      const payload = { ...data, hourlyRate: data.hourlyRate ? parseFloat(data.hourlyRate) : null, totalHoursAllocated: data.totalHoursAllocated ? parseFloat(data.totalHoursAllocated) : 0, contractTypeId: data.contractTypeId || null };
      return isEdit ? trainersApi.update(trainer.id, payload) : trainersApi.create(payload);
    },
    onSuccess: () => { toast.success(isEdit ? 'Modifié' : 'Créé'); onSuccess(); },
    onError: (err) => toast.error(err.response?.data?.message || 'Erreur')
  });

  return (
    <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Prénom *" {...register('firstName')} error={errors.firstName?.message} />
        <Input label="Nom *" {...register('lastName')} error={errors.lastName?.message} />
        <Input label="Email *" type="email" {...register('email')} error={errors.email?.message} />
        <Input label="Téléphone" {...register('phone')} />
        <Input label="Ville" {...register('city')} />
        <Input label="Code postal" {...register('postalCode')} />
        <Input label="Titre" {...register('title')} />
        <Select label="Contrat" {...register('contractTypeId')} options={contractTypes.map(ct => ({ value: ct.id, label: ct.name }))} />
        <Input label="Taux horaire (€)" type="number" step="0.01" {...register('hourlyRate')} />
        <Input label="Heures allouées" type="number" {...register('totalHoursAllocated')} />
        <Select label="Statut" {...register('status')} options={[{ value: 'ACTIVE', label: 'Actif' }, { value: 'INACTIVE', label: 'Inactif' }, { value: 'PENDING', label: 'En attente' }]} />
      </div>
      <Textarea label="Notes" {...register('notes')} />
      <div className="flex justify-end gap-3 pt-4 border-t border-dark-700">
        <Button type="button" variant="ghost" onClick={onCancel}>Annuler</Button>
        <Button type="submit" variant="primary" isLoading={mutation.isPending}>{isEdit ? 'Modifier' : 'Créer'}</Button>
      </div>
    </form>
  );
};

export default TrainerForm;
