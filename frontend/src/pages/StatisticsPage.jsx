import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, Clock, TrendingUp, Building2, Award, Briefcase, Download } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend } from 'recharts';
import { statsApi, dataApi } from '../services/api';
import { Card, Button, Select, Skeleton } from '../components/common';
import { formatCurrency, formatHours, formatNumber, downloadBlob } from '../utils/helpers';
import toast from 'react-hot-toast';

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f97316', '#10b981', '#06b6d4', '#eab308', '#ef4444'];

const StatisticsPage = () => {
  const [period, setPeriod] = useState('12');

  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats', period],
    queryFn: () => statsApi.getDashboard().then(res => res.data.data)
  });

  const handleExport = async () => {
    try {
      const response = await dataApi.exportTrainers();
      downloadBlob(response.data, `statistiques_${new Date().toISOString().split('T')[0]}.csv`);
      toast.success('Export réussi');
    } catch { toast.error('Erreur export'); }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => <Card key={i} className="p-6"><Skeleton className="h-24" /></Card>)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => <Card key={i} className="p-6"><Skeleton className="h-80" /></Card>)}
        </div>
      </div>
    );
  }

  const { trainers = {}, hours = {}, byContractType = [], byDepartment = [], topSkills = [], monthlyTrend = [] } = stats || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Statistiques</h1>
          <p className="text-dark-400 mt-1">Vue d'ensemble des données</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={period} onChange={(e) => setPeriod(e.target.value)} options={[
            { value: '3', label: '3 derniers mois' },
            { value: '6', label: '6 derniers mois' },
            { value: '12', label: '12 derniers mois' }
          ]} />
          <Button variant="secondary" icon={Download} onClick={handleExport}>Exporter</Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Users} label="Formateurs actifs" value={formatNumber(trainers.active)} subvalue={`${trainers.total || 0} au total`} color="blue" />
        <StatCard icon={Clock} label="Heures utilisées" value={formatHours(hours.totalUsed)} subvalue={`sur ${formatHours(hours.totalAllocated)}`} color="purple" />
        <StatCard icon={TrendingUp} label="Taux horaire moyen" value={formatCurrency(hours.avgHourlyRate)} subvalue="par heure" color="green" />
        <StatCard icon={Users} label="En attente" value={formatNumber(trainers.pending)} subvalue="à valider" color="orange" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Évolution des heures</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="totalHours" stroke="#3b82f6" strokeWidth={2} fill="url(#colorHours)" name="Heures" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Répartition par type de contrat</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byContractType} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="count" label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}>
                  {byContractType.map((entry, i) => <Cell key={i} fill={entry.contractType?.color || COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} />
                <Legend formatter={(value, entry) => <span className="text-dark-300">{entry.payload.contractType?.name || 'N/A'}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Formateurs par filière</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byDepartment.slice(0, 8)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis type="number" stroke="#64748b" fontSize={12} />
                <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={12} width={120} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} />
                <Bar dataKey="trainerCount" name="Formateurs" radius={[0, 4, 4, 0]}>
                  {byDepartment.slice(0, 8).map((entry, i) => <Cell key={i} fill={entry.color || COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Top compétences</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topSkills.slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} angle={-45} textAnchor="end" height={80} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} />
                <Bar dataKey="trainerCount" name="Formateurs" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Summary Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Détail par type de contrat</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-700">
                  <th className="text-left py-3 px-4 text-dark-400 font-medium">Type</th>
                  <th className="text-right py-3 px-4 text-dark-400 font-medium">Formateurs</th>
                  <th className="text-right py-3 px-4 text-dark-400 font-medium">Heures</th>
                </tr>
              </thead>
              <tbody>
                {byContractType.map((ct, i) => (
                  <tr key={i} className="border-b border-dark-700/50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: ct.contractType?.color || COLORS[i] }} />
                        <span className="text-white">{ct.contractType?.name || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="text-right py-3 px-4 text-dark-300">{ct.count}</td>
                    <td className="text-right py-3 px-4 text-dark-300">{formatHours(ct.totalHours)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Détail par filière</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-700">
                  <th className="text-left py-3 px-4 text-dark-400 font-medium">Filière</th>
                  <th className="text-right py-3 px-4 text-dark-400 font-medium">Formateurs</th>
                  <th className="text-right py-3 px-4 text-dark-400 font-medium">Heures utilisées</th>
                </tr>
              </thead>
              <tbody>
                {byDepartment.slice(0, 8).map((dept, i) => (
                  <tr key={i} className="border-b border-dark-700/50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: dept.color || COLORS[i] }} />
                        <span className="text-white">{dept.name}</span>
                      </div>
                    </td>
                    <td className="text-right py-3 px-4 text-dark-300">{dept.trainerCount}</td>
                    <td className="text-right py-3 px-4 text-dark-300">{formatHours(dept.hoursUsed)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, subvalue, color }) => {
  const colors = { blue: 'from-blue-500 to-blue-600', purple: 'from-purple-500 to-purple-600', green: 'from-green-500 to-green-600', orange: 'from-orange-500 to-orange-600' };
  return (
    <Card className="p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-dark-400 text-sm">{label}</p>
          <p className="text-2xl font-bold text-white mt-1">{value}</p>
          {subvalue && <p className="text-dark-400 text-sm mt-1">{subvalue}</p>}
        </div>
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </Card>
  );
};

export default StatisticsPage;
