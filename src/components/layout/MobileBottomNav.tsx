import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Tag, User, Store, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';

export function MobileBottomNav() {
  const { pathname } = useLocation();
  const { profile } = useAuth();

  const items = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/search', label: 'Search', icon: Search },
    { to: '/deals', label: 'Deals', icon: Tag },
    ...(profile?.role === 'business_owner'
      ? [{ to: '/owner', label: 'Business', icon: Store }]
      : []),
    ...(profile?.role === 'admin'
      ? [{ to: '/admin', label: 'Admin', icon: ShieldCheck }]
      : []),
    { to: '/profile', label: 'Profile', icon: User },
  ];

  const colsClass = items.length === 5 ? 'grid-cols-5' : 'grid-cols-4';

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-[#0A2540] border-t border-slate-200 dark:border-slate-800 shadow-lg">
      <div className={`grid ${colsClass} h-16`}>
        {items.map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                active
                  ? 'text-vendora-blue dark:text-blue-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-vendora-navy dark:hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
