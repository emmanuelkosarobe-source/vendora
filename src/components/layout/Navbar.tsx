import { Link, useLocation } from 'react-router-dom';
import { Store, ShieldCheck, User, LogOut } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';

export function Navbar() {
  const { user, profile, signOut } = useAuth();
  const { pathname } = useLocation();

  const navLink = (to: string, label: string) => {
    const active = pathname === to;
    return (
      <Link
        to={to}
        className={`text-sm font-medium transition-colors ${
          active ? 'text-white' : 'text-blue-200 hover:text-white'
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <header
      style={{ backgroundColor: '#0A2540' }}
      className="sticky top-0 z-40 text-white shadow-md"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Clean, wider white logo container */}
        <Link
          to="/"
          className="flex items-center justify-center shrink-0 bg-white rounded-2xl shadow-sm px-5 sm:px-7 h-16 hover:shadow-md transition-shadow"
        >
          <img
            src="/findora-logo-color.png"
            alt="Findora"
            className="h-12 sm:h-14 w-auto max-w-none object-contain"
          />
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {navLink('/', 'Home')}
          {navLink('/search', 'Search')}
          {navLink('/deals', 'Deals')}
          {navLink('/pricing', 'Pricing')}
          {profile?.role === 'business_owner' && (
            <Link
              to="/owner"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-200 hover:text-white"
            >
              <Store className="w-4 h-4" />
              My Business
            </Link>
          )}
          {profile?.role === 'admin' && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-300 hover:text-amber-200"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 text-sm font-medium bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">{profile?.full_name?.split(' ')[0] || 'Account'}</span>
              </Link>
              <button
                onClick={signOut}
                title="Sign out"
                className="p-2 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              style={{ backgroundColor: '#1D64EC' }}
              className="hover:opacity-90 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-opacity shadow-sm"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
