import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  CheckCircle2,
  Star,
  ArrowRight,
  SlidersHorizontal,
  Store,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { UNIPORT_AREAS } from '../../lib/utils';
import type { Business, Category } from '../../types/database';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const initialArea = searchParams.get('area') || 'All Locations';
  const initialCategory = searchParams.get('category') || '';
  const initialVerified = searchParams.get('verified') === 'true';

  const [query, setQuery] = useState(initialQ);
  const [area, setArea] = useState(initialArea);
  const [categorySlug, setCategorySlug] = useState(initialCategory);
  const [verifiedOnly, setVerifiedOnly] = useState(initialVerified);

  const [categories, setCategories] = useState<Category[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .then(({ data }) => {
        if (data) setCategories(data as Category[]);
      });
  }, []);

  useEffect(() => {
    async function fetchResults() {
      setLoading(true);
      let req = supabase
        .from('businesses')
        .select('*, category:categories(*)')
        .eq('status', 'approved')
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false });

      if (initialQ.trim()) {
        req = req.or(
          `name.ilike.%${initialQ.trim()}%,short_description.ilike.%${initialQ.trim()}%`
        );
      }
      if (initialArea && initialArea !== 'All Locations') {
        req = req.eq('area', initialArea);
      }
      if (initialVerified) {
        req = req.eq('is_verified', true);
      }

      const { data } = await req;
      let results = (data as Business[]) || [];

      if (initialCategory) {
        results = results.filter((b) => b.category?.slug === initialCategory);
      }

      setBusinesses(results);
      setLoading(false);
    }

    fetchResults();
  }, [initialQ, initialArea, initialCategory, initialVerified]);

  const applyFilters = (e?: FormEvent) => {
    if (e) e.preventDefault();
    const next = new URLSearchParams();
    if (query.trim()) next.set('q', query.trim());
    if (area && area !== 'All Locations') next.set('area', area);
    if (categorySlug) next.set('category', categorySlug);
    if (verifiedOnly) next.set('verified', 'true');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setQuery('');
    setArea('All Locations');
    setCategorySlug('');
    setVerifiedOnly(false);
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2540]">
          Discover Businesses
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Find verified vendors, shops, and services across UniPort, Choba, and Port Harcourt.
        </p>
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={applyFilters}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 mb-8 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search business name or service..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
            />
          </div>

          <div className="md:col-span-3 relative">
            <MapPin className="w-4 h-4 text-[#1D64EC] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC] cursor-pointer"
            >
              {UNIPORT_AREAS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC] cursor-pointer"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              style={{ backgroundColor: '#1D64EC' }}
              className="w-full hover:opacity-90 text-white font-semibold py-2.5 rounded-xl text-sm transition-opacity cursor-pointer"
            >
              Apply Filters
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="w-4 h-4 rounded accent-[#10B981]"
            />
            <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
            Verified businesses only
          </label>

          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-semibold text-slate-500 hover:text-[#0A2540] cursor-pointer inline-flex items-center gap-1"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Reset all filters
          </button>
        </div>
      </form>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 bg-white rounded-2xl border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : businesses.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {businesses.map((biz) => (
            <Link
              key={biz.id}
              to={`/business/${biz.slug}`}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col"
            >
              <div
                style={{ backgroundColor: biz.is_featured ? '#F59E0B' : '#1D64EC' }}
                className="h-2"
              />
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-[#0A2540] flex items-center gap-1.5">
                      {biz.name}
                      {biz.is_verified && (
                        <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                      )}
                    </h2>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                      {biz.category?.name || 'Local Business'} • {biz.area}
                    </p>
                  </div>
                  {biz.is_featured && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                      Featured
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-600 mt-3 line-clamp-2 flex-1">
                  {biz.short_description}
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#1D64EC]">
                  <span>View Profile & Catalogue</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <Store className="w-10 h-10 text-[#1D64EC] mx-auto mb-3 opacity-80" />
          <h2 className="text-lg font-bold text-[#0A2540]">
            No businesses found
          </h2>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            Try a wider location, different search term, or reset your filters.
          </p>
          <button
            onClick={clearFilters}
            style={{ backgroundColor: '#1D64EC' }}
            className="mt-5 hover:opacity-90 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-opacity cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}
