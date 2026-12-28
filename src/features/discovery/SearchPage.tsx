import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  CheckCircle2,
  Star,
  SlidersHorizontal,
  Store,
  ShoppingBag,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { UNIPORT_AREAS, formatNaira } from '../../lib/utils';
import type { Business, Category } from '../../types/database';

type BusinessCardData = Business & { logo_url?: string | null };

interface ProductResult {
  id: string;
  name: string;
  price: number;
  image_url?: string | null;
  is_available?: boolean;
  business?: {
    id: string;
    name: string;
    slug: string;
    area: string;
    is_verified?: boolean;
  } | null;
}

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
  const [businesses, setBusinesses] = useState<BusinessCardData[]>([]);
  const [products, setProducts] = useState<ProductResult[]>([]);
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

      const [bizRes, prodRes] = await Promise.all([
        req,
        initialQ.trim()
          ? supabase
              .from('products')
              .select('id, name, price, image_url, is_available, business:businesses(id, name, slug, area, is_verified)')
              .ilike('name', `%${initialQ.trim()}%`)
              .limit(24)
          : Promise.resolve({ data: [] as ProductResult[] }),
      ]);

      let bizResults = (bizRes.data as BusinessCardData[]) || [];
      if (initialCategory) {
        bizResults = bizResults.filter((b) => b.category?.slug === initialCategory);
      }
      setBusinesses(bizResults);

      let prodResults = (prodRes.data as ProductResult[]) || [];
      if (initialArea && initialArea !== 'All Locations') {
        prodResults = prodResults.filter((p) => p.business?.area === initialArea);
      }
      if (initialVerified) {
        prodResults = prodResults.filter((p) => p.business?.is_verified);
      }
      setProducts(prodResults);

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
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#0A2540]">
          Discover Businesses &amp; Products
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
          Search verified vendors, shops, and products across UniPort, Choba, and Port Harcourt.
        </p>
      </div>

      {/* Compact Filter Bar */}
      <form
        onSubmit={applyFilters}
        className="bg-white rounded-xl border border-slate-200 shadow-xs p-3 space-y-3"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search product, business, or service..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
            />
          </div>

          <div className="md:col-span-3 relative">
            <MapPin className="w-3.5 h-3.5 text-[#1D64EC] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full pl-8 pr-2 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC] cursor-pointer"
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
              className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC] cursor-pointer"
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
              className="w-full hover:opacity-90 text-white font-semibold py-2 rounded-lg text-xs sm:text-sm transition-opacity cursor-pointer"
            >
              Search
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="w-3.5 h-3.5 rounded accent-[#10B981]"
            />
            <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
            Verified only
          </label>

          <button
            type="button"
            onClick={clearFilters}
            className="text-[11px] font-semibold text-slate-500 hover:text-[#0A2540] cursor-pointer inline-flex items-center gap-1"
          >
            <SlidersHorizontal className="w-3 h-3" />
            Reset
          </button>
        </div>
      </form>

      {/* Matching Products Section (Jumia-style compact grid) */}
      {!loading && products.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center gap-1.5">
            <ShoppingBag className="w-4 h-4 text-[#1D64EC]" />
            <h2 className="text-sm sm:text-base font-extrabold text-[#0A2540]">
              Matching Products ({products.length})
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {products.map((p) => (
              <Link
                key={p.id}
                to={`/business/${p.business?.slug}`}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col"
              >
                <div className="aspect-square bg-slate-100 overflow-hidden">
                  {p.image_url ? (
                    <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[11px] text-slate-400">
                      No photo
                    </div>
                  )}
                </div>
                <div className="p-2.5 flex flex-col justify-between flex-1">
                  <p className="text-xs font-medium text-[#0A2540] line-clamp-2 leading-snug">
                    {p.name}
                  </p>
                  <div className="mt-1.5">
                    <p className="text-sm font-extrabold text-[#0A2540]">
                      {formatNaira(p.price)}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate mt-0.5">
                      {p.business?.name} • {p.business?.area}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Matching Businesses Section */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-32 bg-white rounded-xl border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : businesses.length > 0 ? (
        <section className="space-y-2.5">
          <h2 className="text-sm sm:text-base font-extrabold text-[#0A2540]">
            Businesses ({businesses.length})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {businesses.map((biz) => (
              <Link
                key={biz.id}
                to={`/business/${biz.slug}`}
                className="bg-white rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition-all p-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start gap-2.5 mb-2">
                    <div className="w-10 h-10 rounded-full border border-slate-200 bg-blue-50 overflow-hidden shrink-0 flex items-center justify-center">
                      {biz.logo_url ? (
                        <img src={biz.logo_url} alt={biz.name} className="w-full h-full object-cover" />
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
                    <span className="text-[10px] text-slate-400">View Store</span>
                  )}
                  <span className="text-[11px] font-semibold text-[#1D64EC]">Open →</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : (
        products.length === 0 && (
          <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center">
            <Store className="w-8 h-8 text-[#1D64EC] mx-auto mb-2 opacity-80" />
            <h2 className="text-sm font-bold text-[#0A2540]">
              No matching businesses or products found
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Try a wider location, different keyword, or reset your filters.
            </p>
            <button
              onClick={clearFilters}
              style={{ backgroundColor: '#1D64EC' }}
              className="mt-4 hover:opacity-90 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-opacity cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        )
      )}
    </div>
  );
}
