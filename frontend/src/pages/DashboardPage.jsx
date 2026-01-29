import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Users, Clock, TrendingUp, ChevronRight } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { statsApi } from '../services/api';
import { Card, ProgressBar, Skeleton } from '../components/common';
import { formatCurrency, formatHours, formatNumber, cn } from '../utils/helpers';

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f97316', '#10b981'];

const StatCard = ({ title, value, subtitle, icon: Icon, color }) => {
  const colors = { primary: 'from-primary-500 to-primary-600', purple: 'from-purple-500 to-purple-600', green: 'from-green-500 to-green-600', orange: 'from-orange-500 to-orange-600' };
  return (
    <Card className="p-6 relative overflow-hidden">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-dark-400 text-sm font-medium">{title}</p>
          <h3 className="text-3xl font-bold text-white mt-2">{value}</h3>
          {subtitle && <p className="text-dark-400 text-sm mt-1">{subtitle}</p>}
        </div>
        <div className={cn('w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center', colors[color])}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </Card>
  );
};

const DashboardPage = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => statsApi.getDashboard().then(res => res.data.data),
    refetchInterval: 60000
  });

  if (isLoading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => <Card key={i} className="p-6"><Skeleton className="h-24" /></Card>)}
      </div>
    </div>
  );

  const { trainers = {}, hours = {}, byContractType = [], byDepartment = [], topSkills = [], monthlyTrend = [] } = stats || {};

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Formateurs actifs" value={formatNumber(trainers.active)} subtitle={`${trainers.total || 0} au total`} icon={Users} color="primary" />
        <StatCard title="Heures utilisées" value={formatHours(hours.totalUsed)} subtitle={`sur ${formatHours(hours.totalAllocated)}`} icon={Clock} color="purple" />
        <StatCard title="Taux horaire moyen" value={formatCurrency(hours.avgHourlyRate)} subtitle="par heure" icon={TrendingUp} color="green" />
        <StatCard title="En attente" value={formatNumber(trainers.pending)} subtitle="à valider" icon={Users} color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Évolution mensuelle</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend}>
                <defs><linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient></defs>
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
          <h3 className="text-lg font-semibold text-white mb-6">Par type de contrat</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byContractType} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={5} dataKey="count">
                  {byContractType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {byContractType.slice(0, 5).map((ct, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: ct.contractType?.color || COLORS[i] }} />
                  <span className="text-dark-300">{ct.contractType?.name || 'N/A'}</span>
                </div>
                <span className="text-white font-medium">{ct.count}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white">Filières principales</h3>
            <Link to="/departments" className="text-primary-500 hover:text-primary-400 text-sm flex items-center gap-1">Voir tout <ChevronRight className="w-4 h-4" /></Link>
          </div>
          <div className="space-y-4">
            {byDepartment.slice(0, 5).map((dept, i) => (
              <div key={i} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: dept.color || COLORS[i] }} />
                    <span className="text-white font-medium">{dept.name}</span>
                  </div>
                  <span className="text-dark-400 text-sm">{dept.trainerCount} formateurs</span>
                </div>
                <ProgressBar value={parseFloat(dept.hoursUsed) || 0} max={parseFloat(dept.hoursAllocated) || 100} />
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white">Compétences populaires</h3>
            <Link to="/skills" className="text-primary-500 hover:text-primary-400 text-sm flex items-center gap-1">Voir tout <ChevronRight className="w-4 h-4" /></Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topSkills.slice(0, 6)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis type="number" stroke="#64748b" fontSize={12} />
                <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={12} width={100} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} />
                <Bar dataKey="trainerCount" fill="#8b5cf6" radius={[0, 4, 4, 0]} name="Formateurs" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;
