import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  CheckCircle2,
  Star,
  ArrowRight,
  Store,
  Clock,
} from 'lucide-react';
import { getCategoryIcon } from '../../lib/categoryIcons';
import { supabase } from '../../lib/supabase';
import { UNIPORT_AREAS } from '../../lib/utils';
import type { Business, Category } from '../../types/database';

type BusinessCardData = Business & { logo_url?: string | null };

interface RecentBiz {
  id: string;
  slug: string;
  name: string;
  area: string;
  logo_url?: string | null;
}

export function HomePage() {
  const [query, setQuery] = useState('');
  const [area, setArea] = useState<string>('All Locations');
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<BusinessCardData[]>([]);
  const [recent, setRecent] = useState<RecentBiz[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const saved = localStorage.getItem('findora_recent_businesses');
      if (saved) setRecent(JSON.parse(saved).slice(0, 8));
    } catch {
      // ignore storage errors
    }

    async function loadHomeData() {
      setLoading(true);
      const [catRes, bizRes] = await Promise.all([
        supabase
          .from('categories')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true })
          .limit(8),
        supabase
          .from('businesses')
          .select('*, category:categories(*)')
          .eq('status', 'approved')
          .order('is_featured', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(8),
      ]);

      if (catRes.data) setCategories(catRes.data as Category[]);
      if (bizRes.data) setFeatured(bizRes.data as BusinessCardData[]);
      setLoading(false);
    }

    loadHomeData();
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (area !== 'All Locations') params.set('area', area);
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-8">
      {/* Compact Hero + Search */}
      <section className="bg-gradient-to-br from-[#0A2540] via-[#0D3B8E] to-[#1D64EC] text-white">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-semibold uppercase tracking-wider bg-white/15 text-blue-100 px-2.5 py-0.5 rounded-full mb-2.5">
              <MapPin className="w-3 h-3" />
              UniPort • Choba • Port Harcourt
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Discover Great Businesses Around You.
            </h1>
            <p className="text-blue-100 text-xs sm:text-sm mt-2 max-w-2xl">
              Find trusted shops, products, and services. Compare prices and connect on WhatsApp.
            </p>

            {/* Compact Search Bar */}
            <form
              onSubmit={handleSearch}
              className="mt-4 bg-white rounded-xl p-1.5 shadow-lg flex flex-col sm:flex-row gap-1.5"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products, shops, services..."
                  className="w-full pl-9 pr-3 py-2 text-[#0A2540] placeholder-slate-400 text-xs sm:text-sm rounded-lg focus:outline-none"
                />
              </div>

              <div className="relative sm:w-44 border-t sm:border-t-0 sm:border-l border-slate-200">
                <MapPin className="w-3.5 h-3.5 text-[#1D64EC] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full pl-8 pr-2 py-2 text-xs sm:text-sm font-medium text-[#0A2540] bg-transparent rounded-lg focus:outline-none cursor-pointer"
                >
                  {UNIPORT_AREAS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                style={{ backgroundColor: '#1D64EC' }}
                className="hover:opacity-90 text-white text-xs sm:text-sm font-semibold px-5 py-2 rounded-lg transition-opacity cursor-pointer shrink-0"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Recently Viewed Strip (Jumia-style) */}
      {recent.length > 0 && (
        <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="bg-slate-800 rounded-xl p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                <Clock className="w-3.5 h-3.5 text-[#F59E0B]" />
                Recently viewed
              </span>
              <Link to="/search" className="text-[11px] font-semibold text-blue-200 hover:text-white">
                View all →
              </Link>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {recent.map((r) => (
                <Link
                  key={r.id}
                  to={`/business/${r.slug}`}
                  className="bg-white rounded-lg p-2 flex items-center gap-2 shrink-0 w-44 hover:shadow-sm transition-shadow"
                >
                  <div className="w-9 h-9 rounded-lg bg-blue-50 overflow-hidden shrink-0 flex items-center justify-center">
                    {r.logo_url ? (
                      <img src={r.logo_url} alt={r.name} className="w-full h-full object-cover" />
                    ) : (
                      <Store className="w-4 h-4 text-[#1D64EC]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-[#0A2540] truncate">{r.name}</p>
                    <p className="text-[10px] text-slate-500 truncate">{r.area}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Compact Popular Categories */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base sm:text-lg font-extrabold text-[#0A2540]">
            Popular Categories
          </h2>
          <Link
            to="/search"
            className="text-xs font-semibold text-[#1D64EC] hover:underline inline-flex items-center gap-1"
          >
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {categories.map((cat) => {
            const Icon = getCategoryIcon(cat.name);
            return (
              <Link
                key={cat.id}
                to={`/search?category=${cat.slug}`}
                className="bg-white rounded-xl p-2.5 border border-slate-200/80 shadow-xs hover:shadow-sm hover:border-[#1D64EC]/40 transition-all flex flex-col items-center text-center group"
              >
                <div className="w-8 h-8 rounded-lg bg-[#EEF5FF] text-[#1D64EC] flex items-center justify-center mb-1.5 group-hover:bg-[#1D64EC] group-hover:text-white transition-colors">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="text-[11px] font-semibold text-[#0A2540] line-clamp-2 leading-tight">
                  {cat.name}
                </h3>
              </Link>
            );
          })}
          {!loading && categories.length === 0 && (
            <p className="col-span-full text-xs text-slate-500">
              No categories found yet. Run <code className="bg-white px-1.5 py-0.5 rounded">supabase/schema.sql</code> in Supabase.
            </p>
          )}
        </div>
      </section>

      {/* Featured & Approved Businesses (Compact Jumia Grid with Logos) */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div
            style={{ backgroundColor: '#0A2540' }}
            className="px-4 py-2.5 flex items-center justify-between text-white"
          >
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]" />
              <h2 className="text-sm sm:text-base font-extrabold">Featured Businesses</h2>
            </div>
            <Link
              to="/search"
              className="text-xs font-semibold text-blue-200 hover:text-white inline-flex items-center gap-1"
            >
              See all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-3 sm:p-4">
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-32 bg-slate-100 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : featured.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                {featured.map((biz) => (
                  <Link
                    key={biz.id}
                    to={`/business/${biz.slug}`}
                    className="bg-white rounded-xl border border-slate-200 hover:shadow-md hover:border-[#1D64EC]/40 transition-all p-3 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start gap-2.5 mb-2">
                        <div className="w-10 h-10 rounded-full border border-slate-200 bg-blue-50 overflow-hidden shrink-0 flex items-center justify-center">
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
                        <div className="min-w-0 flex-1">
                          <h3 className="text-xs sm:text-sm font-bold text-[#0A2540] flex items-center gap-1 truncate">
                            <span className="truncate">{biz.name}</span>
                            {biz.is_verified && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                            )}
                          </h3>
                          <p className="text-[10px] text-slate-500 truncate">
                            {biz.category?.name || 'Local'} • {biz.area}
                          </p>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-600 line-clamp-2 leading-snug">
                        {biz.short_description}
                      </p>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between">
                      {biz.is_featured ? (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                          <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                          Featured
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400">Open</span>
                      )}
                      <span className="text-[11px] font-semibold text-[#1D64EC]">Visit →</span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">
                <Store className="w-8 h-8 text-[#1D64EC] mx-auto mb-2 opacity-80" />
                <h3 className="text-sm font-bold text-[#0A2540]">
                  Be one of the first businesses on Findora!
                </h3>
                <Link
                  to="/auth?mode=business"
                  style={{ backgroundColor: '#1D64EC' }}
                  className="inline-flex items-center gap-1.5 mt-3 hover:opacity-90 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-opacity"
                >
                  List Your Business Free <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Compact Business Owner CTA */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div
          style={{ backgroundColor: '#0A2540' }}
          className="rounded-2xl p-5 sm:p-7 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold">
              Own a business in Port Harcourt?
            </h2>
            <p className="text-blue-200 mt-1 max-w-xl text-xs sm:text-sm">
              Create your free Findora storefront, post products, and reach students directly on WhatsApp.
            </p>
          </div>
          <Link
            to="/auth?mode=business"
            style={{ backgroundColor: '#F59E0B', color: '#0A2540' }}
            className="hover:opacity-90 font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition-opacity shrink-0 inline-flex items-center gap-1.5"
          >
            Join as a Vendor <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
