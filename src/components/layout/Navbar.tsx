import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  Home,
  Search,
  Tag,
  Sparkles,
  Store,
  ShieldCheck,
  User,
  LogOut,
  Sun,
  Moon,
  Laptop,
  Download,
  FileText,
  Shield,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import { useTheme, type ThemeMode } from '../../context/ThemeContext';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { NotificationBell } from '../NotificationBell';

const THEME_OPTIONS: { id: ThemeMode; label: string; icon: typeof Sun }[] = [
  { id: 'system', label: 'System', icon: Laptop },
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
];

export function Navbar() {
  const { user, profile, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const { canInstall, installApp } = usePWAInstall();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const drawerLink = (
    to: string,
    label: string,
    Icon: typeof Home,
    accentClass?: string
  ) => {
    const active = pathname === to;
    return (
      <Link
        to={to}
        onClick={closeMenu}
        className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
          active
            ? 'bg-[#1D64EC] text-white'
            : accentClass ||
              'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
        }`}
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span>{label}</span>
      </Link>
    );
  };

  return (
    <>
      <header
        style={{ backgroundColor: '#0A2540' }}
        className="sticky top-0 z-40 text-white shadow-sm"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-2">
          {/* Left: Hamburger Menu + Logo */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="p-2 rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link
              to="/"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(235,244,255,0.88) 100%)',
                boxShadow:
                  '0 4px 12px rgba(0,0,0,0.18), inset 0 1px 1px rgba(255,255,255,0.95)',
              }}
              className="flex items-center justify-center shrink-0 rounded-full border border-white/60 backdrop-blur-md px-3.5 sm:px-5 h-9 hover:scale-[1.02] transition-transform"
            >
              <img
                src="/findora-logo-color.png"
                alt="Findora"
                className="h-6 w-auto max-w-none object-contain"
              />
            </Link>
          </div>

          {/* Right: Install + Auth */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {canInstall && (
              <button
                type="button"
                onClick={installApp}
                className="inline-flex items-center gap-1 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install</span>
              </button>
            )}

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

      {/* Slide-out App Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            onClick={closeMenu}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          <aside className="relative w-72 max-w-[82vw] h-full bg-white dark:bg-[#0A2540] text-slate-900 dark:text-white shadow-2xl flex flex-col z-10">
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-4 h-14 border-b border-slate-200 dark:border-slate-800">
              <span className="text-base font-extrabold tracking-tight text-[#0A2540] dark:text-white">
                Findora
              </span>
              <button
                type="button"
                onClick={closeMenu}
                aria-label="Close menu"
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Nav Items */}
            <div className="flex-1 overflow-y-auto p-3 space-y-5">
              <div className="space-y-1">
                {drawerLink('/', 'Home', Home)}
                {drawerLink('/search', 'Find Businesses', Search)}
                {drawerLink('/deals', "Today's Deals", Tag)}
                {drawerLink('/pricing', 'Pricing & Plans', Sparkles)}
                {profile?.role === 'business_owner' &&
                  drawerLink('/owner', 'My Business', Store)}
                {profile?.role === 'admin' &&
                  drawerLink(
                    '/admin',
                    'Admin Panel',
                    ShieldCheck,
                    'text-amber-600 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-slate-800'
                  )}
              </div>

              {/* Theme Switcher */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Appearance
                </p>
                <div className="grid grid-cols-3 gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
                  {THEME_OPTIONS.map(({ id, label, icon: Icon }) => {
                    const active = theme === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setTheme(id)}
                        className={`flex flex-col items-center justify-center gap-1 py-2 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-white dark:bg-[#1D64EC] text-[#0A2540] dark:text-white shadow-xs'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Legal & Info (Moved from Footer) */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1">
                <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Platform
                </p>
                {drawerLink('/privacy', 'Privacy Policy', Shield)}
                {drawerLink('/terms', 'Terms of Service', FileText)}
                <div className="flex items-center gap-3 px-3.5 py-2 text-xs text-slate-500 dark:text-slate-400">
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span>Choba, Port Harcourt</span>
                </div>
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              {canInstall && (
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    installApp();
                  }}
                  style={{ backgroundColor: '#1D64EC' }}
                  className="w-full flex items-center justify-center gap-2 text-white text-xs font-bold py-2.5 rounded-xl hover:opacity-90 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Install Findora App
                </button>
              )}

              {user && (
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    signOut();
                  }}
                  className="w-full flex items-center justify-center gap-2 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 text-xs font-bold py-2.5 rounded-xl hover:opacity-90 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              )}

              <p className="text-center text-[10px] text-slate-400 pt-1">
                © 2026 Findora • Discover. Connect. Grow.
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
