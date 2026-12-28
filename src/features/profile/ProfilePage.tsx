import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  ShieldCheck,
  Store,
  LogOut,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Search,
  Tag,
  Heart,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { supabase } from '../../lib/supabase';

interface SavedBusinessItem {
  id: string;
  business_id: string;
  business: {
    id: string;
    name: string;
    slug: string;
    area: string;
    logo_url?: string | null;
    is_verified?: boolean;
  } | null;
}

export function ProfilePage() {
  const { user, profile, signOut } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [savedBusinesses, setSavedBusinesses] = useState<SavedBusinessItem[]>([]);
  const [loadingSaved, setLoadingSaved] = useState(true);

  useEffect(() => {
    if (profile?.full_name) {
      setFullName(profile.full_name);
    }
  }, [profile?.full_name]);

  useEffect(() => {
    async function loadSaved() {
      if (!user) {
        setLoadingSaved(false);
        return;
      }
      setLoadingSaved(true);
      const { data } = await supabase
        .from('saved_businesses')
        .select('id, business_id, business:businesses(id, name, slug, area, logo_url, is_verified)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (data) {
        setSavedBusinesses(
          (data as unknown as SavedBusinessItem[]).filter((item) => Boolean(item.business))
        );
      }
      setLoadingSaved(false);
    }

    loadSaved();
  }, [user]);

  const handleUnsave = async (savedRowId: string) => {
    await supabase.from('saved_businesses').delete().eq('id', savedRowId);
    setSavedBusinesses((prev) => prev.filter((item) => item.id !== savedRowId));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setSuccess(null);
    setSaving(true);

    const { error: updErr } = await supabase
      .from('profiles')
      .update({ full_name: fullName.trim() })
      .eq('id', user.id);

    setSaving(false);
    if (updErr) {
      setError(updErr.message);
    } else {
      setSuccess('Profile updated successfully! Refresh the page to see changes everywhere.');
    }
  };

  const roleLabel =
    profile?.role === 'admin'
      ? 'Administrator'
      : profile?.role === 'business_owner'
        ? 'Business Owner'
        : 'Customer';

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-6 lg:px-8 py-5 pb-24 space-y-4">
      {/* Compact Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div style={{ backgroundColor: '#0A2540' }} className="p-5 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                style={{ backgroundColor: '#1D64EC' }}
                className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
              >
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-extrabold">
                  {profile?.full_name || 'My Account'}
                </h1>
                <p className="text-xs text-blue-200 inline-flex items-center gap-1 mt-0.5">
                  <Mail className="w-3 h-3" />
                  {user?.email}
                </p>
              </div>
            </div>

            <span
              style={{ backgroundColor: '#F59E0B', color: '#0A2540' }}
              className="self-start sm:self-center text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full"
            >
              {roleLabel}
            </span>
          </div>
        </div>

        {/* Role Shortcuts */}
        <div className="p-4 sm:p-5 space-y-3">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(profile?.role === 'business_owner' || profile?.role === 'admin') && (
              <Link
                to="/owner"
                style={{ backgroundColor: '#1D64EC' }}
                className="flex items-center justify-between text-white font-semibold px-3.5 py-2.5 rounded-xl hover:opacity-90 transition-opacity text-xs sm:text-sm"
              >
                <span className="inline-flex items-center gap-2">
                  <Store className="w-4 h-4" />
                  My Business Dashboard
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}

            {profile?.role === 'admin' && (
              <Link
                to="/admin"
                style={{ backgroundColor: '#F59E0B', color: '#0A2540' }}
                className="flex items-center justify-between font-bold px-3.5 py-2.5 rounded-xl hover:opacity-90 transition-opacity text-xs sm:text-sm"
              >
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  Admin Panel
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}

            <Link
              to="/search"
              className="flex items-center justify-between bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[#0A2540] font-semibold px-3.5 py-2.5 rounded-xl transition-colors text-xs sm:text-sm"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="w-4 h-4 text-[#1D64EC]" />
                Explore Businesses
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>

            <Link
              to="/deals"
              className="flex items-center justify-between bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[#0A2540] font-semibold px-3.5 py-2.5 rounded-xl transition-colors text-xs sm:text-sm"
            >
              <span className="inline-flex items-center gap-2">
                <Tag className="w-4 h-4 text-red-500" />
                Today&apos;s Deals
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
          </div>
        </div>
      </div>

      {/* Saved Businesses Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
            <h2 className="text-sm font-extrabold text-[#0A2540]">
              Saved Businesses ({savedBusinesses.length})
            </h2>
          </div>
          <Link to="/search" className="text-[11px] font-semibold text-[#1D64EC] hover:underline">
            Browse more →
          </Link>
        </div>

        {loadingSaved ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[1, 2].map((i) => (
              <div key={i} className="h-14 bg-slate-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : savedBusinesses.length === 0 ? (
          <p className="text-xs text-slate-500 py-2">
            You haven&apos;t saved any businesses yet. Tap the{' '}
            <strong className="text-[#0A2540]">Save</strong> button on any storefront to keep it here.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {savedBusinesses.map((item) => {
              const biz = item.business!;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition-colors"
                >
                  <Link
                    to={`/business/${biz.slug}`}
                    className="flex items-center gap-2.5 min-w-0 flex-1"
                  >
                    <div className="w-10 h-10 rounded-full border border-slate-200 bg-white overflow-hidden shrink-0 flex items-center justify-center">
                      {biz.logo_url ? (
                        <img
                          src={biz.logo_url}
                          alt={biz.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Store className="w-4 h-4 text-[#1D64EC]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0A2540] flex items-center gap-1 truncate">
                        <span className="truncate">{biz.name}</span>
                        {biz.is_verified && (
                          <CheckCircle2 className="w-3 h-3 text-[#10B981] shrink-0" />
                        )}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">{biz.area}</p>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleUnsave(item.id)}
                    title="Remove from saved"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Profile Form */}
      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 sm:p-5 space-y-3"
      >
        <h2 className="text-sm font-extrabold text-[#0A2540]">Account Details</h2>

        {error && (
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Email Address</label>
          <input
            type="email"
            disabled
            value={user?.email || ''}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 text-xs sm:text-sm cursor-not-allowed"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="submit"
            disabled={saving}
            style={{ backgroundColor: '#1D64EC' }}
            className="hover:opacity-90 disabled:opacity-60 text-white font-semibold px-5 py-2 rounded-xl text-xs sm:text-sm transition-opacity cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>

          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-red-600 hover:bg-red-50 px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </form>
    </div>
  );
}
