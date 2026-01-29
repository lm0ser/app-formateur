import React from 'react';
import { cn } from '../../utils/helpers';
import { Loader2 } from 'lucide-react';

export const Button = React.forwardRef(({ children, variant = 'primary', size = 'md', isLoading, disabled, icon: Icon, className, ...props }, ref) => {
  const variants = {
    primary: 'bg-primary-600 text-white hover:bg-primary-700',
    secondary: 'bg-dark-700 text-white hover:bg-dark-600',
    danger: 'bg-red-600 text-white hover:bg-red-700',
    ghost: 'bg-transparent text-dark-300 hover:bg-dark-800 hover:text-white'
  };
  const sizes = { sm: 'px-3 py-1.5 text-sm', md: 'px-4 py-2', lg: 'px-6 py-3 text-lg' };

  return (
    <button ref={ref} disabled={disabled || isLoading} className={cn('inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed', variants[variant], sizes[size], className)} {...props}>
      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : Icon && <Icon className="w-4 h-4" />}
      {children}
    </button>
  );
});
Button.displayName = 'Button';

export const Input = React.forwardRef(({ label, error, icon: Icon, className, ...props }, ref) => (
  <div className="space-y-1.5">
    {label && <label className="block text-sm font-medium text-dark-300">{label}</label>}
    <div className="relative">
      {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />}
      <input ref={ref} className={cn('input', Icon && 'pl-10', error && 'border-red-500', className)} {...props} />
    </div>
    {error && <p className="text-sm text-red-400">{error}</p>}
  </div>
));
Input.displayName = 'Input';

export const Select = React.forwardRef(({ label, error, options = [], placeholder = 'Sélectionner...', className, ...props }, ref) => (
  <div className="space-y-1.5">
    {label && <label className="block text-sm font-medium text-dark-300">{label}</label>}
    <select ref={ref} className={cn('input', error && 'border-red-500', className)} {...props}>
      <option value="">{placeholder}</option>
      {options.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
    </select>
    {error && <p className="text-sm text-red-400">{error}</p>}
  </div>
));
Select.displayName = 'Select';

export const Textarea = React.forwardRef(({ label, error, className, ...props }, ref) => (
  <div className="space-y-1.5">
    {label && <label className="block text-sm font-medium text-dark-300">{label}</label>}
    <textarea ref={ref} className={cn('input resize-none', error && 'border-red-500', className)} rows={4} {...props} />
    {error && <p className="text-sm text-red-400">{error}</p>}
  </div>
));
Textarea.displayName = 'Textarea';

export const Badge = ({ children, variant = 'neutral', className, style }) => {
  const variants = {
    success: 'bg-green-500/20 text-green-400 border-green-500/30',
    warning: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    danger: 'bg-red-500/20 text-red-400 border-red-500/30',
    info: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    neutral: 'bg-dark-600 text-dark-300 border-dark-500'
  };
  return <span className={cn('badge', variants[variant], className)} style={style}>{children}</span>;
};

export const Card = ({ children, className, hover, ...props }) => (
  <div className={cn('card', hover && 'transition-all duration-300 hover:border-primary-500/50', className)} {...props}>{children}</div>
);

export const Avatar = ({ src, initials, size = 'md', className }) => {
  const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-base', xl: 'w-16 h-16 text-lg' };
  if (src) return <img src={src} alt="" className={cn('rounded-full object-cover', sizes[size], className)} />;
  return <div className={cn('rounded-full bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center font-semibold text-white', sizes[size], className)}>{initials}</div>;
};

export const ProgressBar = ({ value, max = 100, className }) => {
  const pct = Math.min(Math.round((value / max) * 100), 100);
  const color = pct > 90 ? 'bg-red-500' : pct > 70 ? 'bg-yellow-500' : 'bg-primary-500';
  return (
    <div className={cn('h-2 bg-dark-700 rounded-full overflow-hidden', className)}>
      <div className={cn('h-full rounded-full transition-all duration-500', color)} style={{ width: `${pct}%` }} />
    </div>
  );
};

export const Spinner = ({ size = 'md', className }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8', xl: 'w-12 h-12' };
  return <Loader2 className={cn('animate-spin text-primary-500', sizes[size], className)} />;
};

export const Skeleton = ({ className }) => <div className={cn('bg-dark-700 rounded animate-pulse', className)} />;

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
    {Icon && <div className="w-16 h-16 rounded-full bg-dark-700 flex items-center justify-center mb-4"><Icon className="w-8 h-8 text-dark-400" /></div>}
    <h3 className="text-lg font-medium text-white mb-2">{title}</h3>
    {description && <p className="text-dark-400 max-w-sm mb-4">{description}</p>}
    {action}
  </div>
);
