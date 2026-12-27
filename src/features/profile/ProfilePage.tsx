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
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { supabase } from '../../lib/supabase';

export function ProfilePage() {
  const { user, profile, signOut } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.full_name) {
      setFullName(profile.full_name);
    }
  }, [profile?.full_name]);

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
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div style={{ backgroundColor: '#0A2540' }} className="p-6 sm:p-8 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                style={{ backgroundColor: '#1D64EC' }}
                className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
              >
                <User className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold">
                  {profile?.full_name || 'My Account'}
                </h1>
                <p className="text-sm text-blue-200 inline-flex items-center gap-1.5 mt-0.5">
                  <Mail className="w-3.5 h-3.5" />
                  {user?.email}
                </p>
              </div>
            </div>

            <span
              style={{ backgroundColor: '#F59E0B', color: '#0A2540' }}
              className="self-start sm:self-center text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full"
            >
              {roleLabel}
            </span>
          </div>
        </div>

        {/* Role Shortcuts */}
        <div className="p-6 sm:p-8 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(profile?.role === 'business_owner' || profile?.role === 'admin') && (
              <Link
                to="/owner"
                style={{ backgroundColor: '#1D64EC' }}
                className="flex items-center justify-between text-white font-semibold px-4 py-3.5 rounded-xl hover:opacity-90 transition-opacity"
              >
                <span className="inline-flex items-center gap-2 text-sm">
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
                className="flex items-center justify-between font-bold px-4 py-3.5 rounded-xl hover:opacity-90 transition-opacity"
              >
                <span className="inline-flex items-center gap-2 text-sm">
                  <ShieldCheck className="w-4 h-4" />
                  Admin Panel
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}

            <Link
              to="/search"
              className="flex items-center justify-between bg-slate-50 hover:bg-slate-100 border border-slate-200 text-vendora-navy font-semibold px-4 py-3.5 rounded-xl transition-colors"
            >
              <span className="inline-flex items-center gap-2 text-sm">
                <Search className="w-4 h-4 text-vendora-blue" />
                Explore Businesses
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>

            <Link
              to="/deals"
              className="flex items-center justify-between bg-slate-50 hover:bg-slate-100 border border-slate-200 text-vendora-navy font-semibold px-4 py-3.5 rounded-xl transition-colors"
            >
              <span className="inline-flex items-center gap-2 text-sm">
                <Tag className="w-4 h-4 text-red-500" />
                Today&apos;s Deals
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
          </div>
        </div>
      </div>

      {/* Edit Profile Form */}
      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4"
      >
        <h2 className="text-lg font-bold text-vendora-navy">Account Details</h2>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-vendora-blue"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
          <input
            type="email"
            disabled
            value={user?.email || ''}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 text-sm cursor-not-allowed"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            style={{ backgroundColor: '#1D64EC' }}
            className="hover:opacity-90 disabled:opacity-60 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition-opacity cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>

          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:bg-red-50 px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </form>
    </div>
  );
}
