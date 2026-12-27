import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Tag, User } from 'lucide-react';

export function MobileBottomNav() {
  const { pathname } = useLocation();

  const items = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/search', label: 'Search', icon: Search },
    { to: '/deals', label: 'Deals', icon: Tag },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 shadow-lg">
      <div className="grid grid-cols-4 h-16">
        {items.map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                active ? 'text-vendora-blue' : 'text-slate-500 hover:text-vendora-navy'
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
