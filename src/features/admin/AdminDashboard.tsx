import { useEffect, useState } from 'react';
import { ShieldCheck, CheckCircle2, XCircle, Star, Store, Users, Clock } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Business } from '../../types/database';

export function AdminDashboard() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [customerCount, setCustomerCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadAdminData = async () => {
    setLoading(true);
    const [bizRes, profRes] = await Promise.all([
      supabase
        .from('businesses')
        .select('*, category:categories(*)')
        .order('created_at', { ascending: false }),
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
    ]);

    if (bizRes.data) setBusinesses(bizRes.data as Business[]);
    setCustomerCount(profRes.count || 0);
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

  const pendingCount = businesses.filter((b) => b.status === 'pending').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center gap-2.5">
        <ShieldCheck className="w-7 h-7 text-[#1D64EC]" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2540]">
            Admin Overview
          </h1>
          <p className="text-sm text-slate-600">
            Approve, verify, and manage businesses on Findora.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-sm font-medium">
            <span>Total Users</span>
            <Users className="w-4 h-4 text-[#1D64EC]" />
          </div>
          <p className="text-3xl font-extrabold text-[#0A2540] mt-2">{customerCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-sm font-medium">
            <span>Total Businesses</span>
            <Store className="w-4 h-4 text-[#10B981]" />
          </div>
          <p className="text-3xl font-extrabold text-[#0A2540] mt-2">{businesses.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-sm font-medium">
            <span>Pending Approvals</span>
            <Clock className="w-4 h-4 text-[#F59E0B]" />
          </div>
          <p className="text-3xl font-extrabold text-[#0A2540] mt-2">{pendingCount}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-[#0A2540]">Business Listings</h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading businesses...</div>
        ) : businesses.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No businesses have registered yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {businesses.map((biz) => (
              <div
                key={biz.id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-[#0A2540]">{biz.name}</h3>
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
