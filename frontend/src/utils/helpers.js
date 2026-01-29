import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

export const cn = (...inputs) => twMerge(clsx(inputs));

export const formatDate = (date, fmt = 'dd/MM/yyyy') => {
  if (!date) return '-';
  return format(typeof date === 'string' ? parseISO(date) : date, fmt, { locale: fr });
};

export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return '-';
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount);
};

export const formatHours = (hours) => hours !== null && hours !== undefined ? `${parseFloat(hours).toFixed(1)}h` : '-';

export const formatNumber = (n) => n !== null && n !== undefined ? new Intl.NumberFormat('fr-FR').format(n) : '-';

export const getStatusColor = (status) => ({
  ACTIVE: 'bg-green-500/20 text-green-400 border-green-500/30',
  INACTIVE: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  PENDING: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  SUSPENDED: 'bg-red-500/20 text-red-400 border-red-500/30'
}[status] || 'bg-gray-500/20 text-gray-400');

export const getStatusLabel = (status) => ({ ACTIVE: 'Actif', INACTIVE: 'Inactif', PENDING: 'En attente', SUSPENDED: 'Suspendu' }[status] || status);

export const getInitials = (firstName, lastName) => `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();

export const downloadBlob = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};
