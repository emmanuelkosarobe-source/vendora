import { Link, useLocation } from 'react-router-dom';
import { Store, ShieldCheck, User, LogOut, Sun, Moon, Laptop } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import { useTheme, type ThemeMode } from '../../context/ThemeContext';
import { NotificationBell } from '../NotificationBell';

const THEME_ORDER: ThemeMode[] = ['system', 'light', 'dark'];

export function Navbar() {
  const { user, profile, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const { pathname } = useLocation();

  const cycleTheme = () => {
    const next = THEME_ORDER[(THEME_ORDER.indexOf(theme) + 1) % THEME_ORDER.length];
    setTheme(next);
  };

  const themeMeta = {
    system: { label: 'System theme', icon: Laptop },
    light: { label: 'Light mode', icon: Sun },
    dark: { label: 'Dark mode', icon: Moon },
  }[theme];

  const ThemeIcon = themeMeta.icon;

  const navLink = (to: string, label: string) => {
    const active = pathname === to;
    return (
      <Link
        to={to}
        className={`text-xs font-semibold transition-colors ${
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
      className="sticky top-0 z-40 text-white shadow-sm"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
        {/* Compact frosted glass pill logo */}
        <Link
          to="/"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(235,244,255,0.88) 100%)',
            boxShadow:
              '0 4px 12px rgba(0,0,0,0.18), inset 0 1px 1px rgba(255,255,255,0.95)',
          }}
          className="flex items-center justify-center shrink-0 rounded-full border border-white/60 backdrop-blur-md px-4 sm:px-5 h-9 sm:h-10 hover:scale-[1.02] transition-transform"
        >
          <img
            src="/findora-logo-color.png"
            alt="Findora"
            className="h-6 sm:h-7 w-auto max-w-none object-contain"
          />
        </Link>

        <nav className="hidden md:flex items-center gap-5">
          {navLink('/', 'Home')}
          {navLink('/search', 'Search')}
          {navLink('/deals', 'Deals')}
          {navLink('/pricing', 'Pricing')}
          {profile?.role === 'business_owner' && (
            <Link
              to="/owner"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-200 hover:text-white"
            >
              <Store className="w-3.5 h-3.5" />
              My Business
            </Link>
          )}
          {profile?.role === 'admin' && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:text-amber-200"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={cycleTheme}
            title={`${themeMeta.label} (click to switch)`}
            aria-label={themeMeta.label}
            className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ThemeIcon className="w-4 h-4" />
          </button>

          {user ? (
            <>
              <NotificationBell />
              <Link
                to="/profile"
                className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 px-2.5 py-1.5 rounded-lg transition-colors"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {profile?.full_name?.split(' ')[0] || 'Account'}
                </span>
              </Link>
              <button
                onClick={signOut}
                title="Sign out"
                className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              style={{ backgroundColor: '#1D64EC' }}
              className="hover:opacity-90 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg transition-opacity shadow-sm"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
