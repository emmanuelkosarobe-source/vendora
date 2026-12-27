import { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Star,
  Store,
  Users,
  Clock,
  MapPin,
  Sparkles,
  Package,
  Tag,
  Eye,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Business } from '../../types/database';

type AdminBusiness = Business & {
  plan?: string | null;
};

export function AdminDashboard() {
  const [businesses, setBusinesses] = useState<AdminBusiness[]>([]);
  const [customerCount, setCustomerCount] = useState(0);
  const [ownerCount, setOwnerCount] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);
  const [productCount, setProductCount] = useState(0);
  const [dealCount, setDealCount] = useState(0);
  const [events, setEvents] = useState({ views: 0, whatsapp: 0, calls: 0 });
  const [planFilter, setPlanFilter] = useState<'all' | 'free' | 'growth' | 'premium'>('all');
  const [loading, setLoading] = useState(true);

  const loadAdminData = async () => {
    setLoading(true);
    const [bizRes, profRes, prodRes, dealRes, evtRes] = await Promise.all([
      supabase
        .from('businesses')
        .select('*, category:categories(*)')
        .order('created_at', { ascending: false }),
      supabase.from('profiles').select('id, role'),
      supabase.from('products').select('id', { count: 'exact', head: true }),
      supabase.from('deals').select('id', { count: 'exact', head: true }).eq('is_active', true),
      supabase.from('business_events').select('event_type'),
    ]);

    if (bizRes.data) setBusinesses(bizRes.data as AdminBusiness[]);

    if (profRes.data) {
      setTotalUsers(profRes.data.length);
      setCustomerCount(profRes.data.filter((p) => p.role === 'customer' || !p.role).length);
      setOwnerCount(profRes.data.filter((p) => p.role === 'business_owner').length);
    }

    setProductCount(prodRes.count || 0);
    setDealCount(dealRes.count || 0);

    if (evtRes.data) {
      setEvents({
        views: evtRes.data.filter((e) => e.event_type === 'profile_view').length,
        whatsapp: evtRes.data.filter((e) => e.event_type === 'whatsapp_click').length,
        calls: evtRes.data.filter((e) => e.event_type === 'call_click').length,
      });
    }

    setLoading(false);
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const updateBusiness = async (
    id: string,
    updates: Partial<Pick<Business, 'status' | 'is_verified' | 'is_featured'>>
  ) => {
    await supabase.from('businesses').update(updates).eq('id', id);
    await loadAdminData();
  };

  const stats = useMemo(() => {
    const pending = businesses.filter((b) => b.status === 'pending').length;
    const approved = businesses.filter((b) => b.status === 'approved').length;
    const verified = businesses.filter((b) => b.is_verified).length;
    const featured = businesses.filter((b) => b.is_featured).length;

    const plans = { free: 0, growth: 0, premium: 0 };
    const locations: Record<string, number> = {};

    for (const b of businesses) {
      const p = (b.plan || 'free').toLowerCase();
      if (p === 'growth') plans.growth += 1;
      else if (p === 'premium') plans.premium += 1;
      else plans.free += 1;

      const area = b.area || 'Unknown';
      locations[area] = (locations[area] || 0) + 1;
    }

    const sortedLocations = Object.entries(locations).sort((a, b) => b[1] - a[1]);

    return { pending, approved, verified, featured, plans, sortedLocations };
  }, [businesses]);

  const filteredBusinesses = useMemo(() => {
    if (planFilter === 'all') return businesses;
    return businesses.filter((b) => (b.plan || 'free').toLowerCase() === planFilter);
  }, [businesses, planFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-24">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-7 h-7 text-[#1D64EC]" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2540]">
              Admin Overview
            </h1>
            <p className="text-sm text-slate-600">
              Platform stats, plans, locations, and business approvals on Findora.
            </p>
          </div>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wide">
            <span>Customers</span>
            <Users className="w-4 h-4 text-[#1D64EC]" />
          </div>
          <p className="text-3xl font-extrabold text-[#0A2540] mt-2">{customerCount}</p>
          <p className="text-xs text-slate-500 mt-1">
            {totalUsers} total users • {ownerCount} owners
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wide">
            <span>Businesses</span>
            <Store className="w-4 h-4 text-[#10B981]" />
          </div>
          <p className="text-3xl font-extrabold text-[#0A2540] mt-2">{businesses.length}</p>
          <p className="text-xs text-slate-500 mt-1">
            {stats.approved} live • {stats.verified} verified
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wide">
            <span>Pending</span>
            <Clock className="w-4 h-4 text-[#F59E0B]" />
          </div>
          <p className="text-3xl font-extrabold text-[#0A2540] mt-2">{stats.pending}</p>
          <p className="text-xs text-slate-500 mt-1">
            {stats.featured} featured listings
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wide">
            <span>Catalog</span>
            <Package className="w-4 h-4 text-[#1D64EC]" />
          </div>
          <p className="text-3xl font-extrabold text-[#0A2540] mt-2">{productCount}</p>
          <p className="text-xs text-slate-500 mt-1 inline-flex items-center gap-1">
            <Tag className="w-3 h-3 text-red-500" /> {dealCount} active deals
          </p>
        </div>
      </div>

      {/* Platform Engagement Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D64EC] flex items-center justify-center">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Profile Views</p>
            <p className="text-xl font-extrabold text-[#0A2540]">{events.views}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#10B981] flex items-center justify-center">
            <MessageCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total WhatsApp Clicks</p>
            <p className="text-xl font-extrabold text-[#0A2540]">{events.whatsapp}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#F59E0B] flex items-center justify-center">
            <Phone className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Phone Calls</p>
            <p className="text-xl font-extrabold text-[#0A2540]">{events.calls}</p>
          </div>
        </div>
      </div>

      {/* Plans & Locations Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Plans */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#F59E0B]" />
            <h2 className="text-lg font-bold text-[#0A2540]">Businesses by Offer / Plan</h2>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-center">
              <p className="text-xs font-bold uppercase text-slate-500">Free</p>
              <p className="text-2xl font-extrabold text-[#0A2540] mt-1">{stats.plans.free}</p>
            </div>
            <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 text-center">
              <p className="text-xs font-bold uppercase text-[#1D64EC]">Growth</p>
              <p className="text-2xl font-extrabold text-[#0A2540] mt-1">{stats.plans.growth}</p>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-center">
              <p className="text-xs font-bold uppercase text-amber-800">Premium</p>
              <p className="text-2xl font-extrabold text-[#0A2540] mt-1">{stats.plans.premium}</p>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Estimated monthly recurring revenue (MRR):{' '}
            <strong className="text-[#0A2540]">
              ₦{(stats.plans.growth * 3000 + stats.plans.premium * 7500).toLocaleString()}
            </strong>
          </p>
        </div>

        {/* Locations */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#1D64EC]" />
            <h2 className="text-lg font-bold text-[#0A2540]">Businesses by Location</h2>
          </div>

          {stats.sortedLocations.length === 0 ? (
            <p className="text-sm text-slate-500">No locations yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
              {stats.sortedLocations.map(([area, count]) => {
                const pct =
                  businesses.length > 0 ? Math.round((count / businesses.length) * 100) : 0;
                return (
                  <div key={area} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#0A2540]">{area}</span>
                      <span className="text-slate-500">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${pct}%`, backgroundColor: '#1D64EC' }}
                        className="h-full rounded-full"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Business Listings Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#0A2540]">Business Listings</h2>
          <div className="flex items-center gap-1.5">
            {(['all', 'free', 'growth', 'premium'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlanFilter(p)}
                className={`text-xs font-bold uppercase px-3 py-1 rounded-full cursor-pointer transition-colors ${
                  planFilter === p
                    ? 'bg-[#0A2540] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading businesses...</div>
        ) : filteredBusinesses.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No businesses match this filter.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredBusinesses.map((biz) => {
              const plan = (biz.plan || 'free').toLowerCase();
              return (
                <div
                  key={biz.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-[#0A2540]">{biz.name}</h3>
                      <span
                        className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          plan === 'premium'
                            ? 'bg-amber-100 text-amber-800'
                            : plan === 'growth'
                              ? 'bg-blue-50 text-[#1D64EC]'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {plan}
                      </span>
                      <span
                        className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          biz.status === 'approved'
                            ? 'bg-emerald-50 text-emerald-700'
                            : biz.status === 'pending'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {biz.status}
                      </span>
                      {biz.is_verified && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#1D64EC]">
                          Verified
                        </span>
                      )}
                      {biz.is_featured && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {biz.category?.name} • {biz.area} • {biz.phone}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {biz.status !== 'approved' && (
                      <button
                        onClick={() => updateBusiness(biz.id, { status: 'approved' })}
                        style={{ backgroundColor: '#10B981' }}
                        className="inline-flex items-center gap-1 text-xs font-semibold hover:opacity-90 text-white px-3 py-1.5 rounded-lg cursor-pointer transition-opacity"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                    )}
                    {biz.status !== 'suspended' && (
                      <button
                        onClick={() => updateBusiness(biz.id, { status: 'suspended' })}
                        className="inline-flex items-center gap-1 text-xs font-semibold bg-red-50 hover:bg-red-100 text-red-700 px-3 py-1.5 rounded-lg cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Suspend
                      </button>
                    )}
                    <button
                      onClick={() => updateBusiness(biz.id, { is_verified: !biz.is_verified })}
                      className="inline-flex items-center gap-1 text-xs font-semibold bg-blue-50 hover:bg-blue-100 text-[#1D64EC] px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {biz.is_verified ? 'Unverify' : 'Verify'}
                    </button>
                    <button
                      onClick={() => updateBusiness(biz.id, { is_featured: !biz.is_featured })}
                      className="inline-flex items-center gap-1 text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-800 px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      <Star className="w-3.5 h-3.5" />
                      {biz.is_featured ? 'Unfeature' : 'Feature'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
