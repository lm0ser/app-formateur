import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Lock, Eye, EyeOff, GraduationCap, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../context/authStore';
import { cn } from '../utils/helpers';

const schema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis')
});

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const onSubmit = async (data) => {
    const result = await login(data.email, data.password);
    if (result.success) { toast.success('Connexion réussie'); navigate('/dashboard'); }
    else toast.error(result.message);
  };

  return (
    <div className="min-h-screen bg-dark-900 flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 via-purple-600 to-pink-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute top-20 left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse" />
        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center"><GraduationCap className="w-8 h-8" /></div>
            <div><h1 className="text-3xl font-bold">Gestion Formateurs</h1><p className="text-white/80">Université</p></div>
          </div>
          <h2 className="text-4xl font-bold mb-4">Gérez vos formateurs<br />en toute simplicité</h2>
          <p className="text-white/80 text-lg max-w-md">Une plateforme complète pour la gestion des formateurs, contrats, heures et compétences.</p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center"><GraduationCap className="w-6 h-6 text-white" /></div>
            <div><h1 className="text-xl font-bold text-white">Gestion Formateurs</h1><p className="text-sm text-dark-400">Université</p></div>
          </div>

          <div className="mb-8"><h2 className="text-2xl font-bold text-white mb-2">Connexion</h2><p className="text-dark-400">Entrez vos identifiants pour accéder à votre espace</p></div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">Adresse email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
                <input type="email" {...register('email')} placeholder="nom@universite.fr" className={cn('input pl-10', errors.email && 'border-red-500')} />
              </div>
              {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
                <input type={showPassword ? 'text' : 'password'} {...register('password')} placeholder="••••••••" className={cn('input pl-10 pr-12', errors.password && 'border-red-500')} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400 hover:text-white">
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-sm text-red-400">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={isLoading} className="w-full py-3 px-4 rounded-lg font-medium text-white bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-700 hover:to-purple-700 disabled:opacity-50 flex items-center justify-center gap-2">
              {isLoading ? <><Loader2 className="w-5 h-5 animate-spin" />Connexion...</> : 'Se connecter'}
            </button>
          </form>

          <div className="mt-8 p-4 bg-dark-800/50 border border-dark-700 rounded-lg">
            <p className="text-sm text-dark-400 mb-2">Identifiants de démonstration :</p>
            <p className="text-sm text-dark-300">Email: <span className="text-primary-400">admin@universite.fr</span></p>
            <p className="text-sm text-dark-300">Mot de passe: <span className="text-primary-400">Admin123!</span></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
