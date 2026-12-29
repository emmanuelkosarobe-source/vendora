import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Tag, Store, User, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';

export function MobileBottomNav() {
  const { pathname } = useLocation();
  const { user, profile } = useAuth();

  const items = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/search', label: 'Explore', icon: Search },
    { to: '/deals', label: 'Deals', icon: Tag },
    ...(profile?.role === 'business_owner'
      ? [{ to: '/owner', label: 'My Shop', icon: Store }]
      : []),
    ...(profile?.role === 'admin'
      ? [{ to: '/admin', label: 'Admin', icon: ShieldCheck }]
      : []),
    { to: user ? '/profile' : '/auth', label: user ? 'Account' : 'Sign In', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0A2540]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
      <div className="max-w-lg mx-auto h-16 px-2 flex items-center justify-around">
        {items.map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center justify-center gap-1 px-3 py-1.5 rounded-xl transition-colors ${
                active
                  ? 'text-[#1D64EC] dark:text-blue-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-[#0A2540] dark:hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.5 : 2} />
              <span className="text-[11px] font-semibold leading-none">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
