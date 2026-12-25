import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  CheckCircle2,
  Star,
  ArrowRight,
  Store,
  Utensils,
  Shirt,
  Laptop,
  Sparkles,
  Camera,
  Palette,
  ShoppingBag,
  GraduationCap,
  Calendar,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { UNIPORT_AREAS } from '../../lib/utils';
import type { Business, Category } from '../../types/database';

const ICON_MAP: Record<string, typeof Store> = {
  utensils: Utensils,
  shirt: Shirt,
  sparkles: Sparkles,
  laptop: Laptop,
  palette: Palette,
  camera: Camera,
  'shopping-bag': ShoppingBag,
  'graduation-cap': GraduationCap,
  calendar: Calendar,
};

export function HomePage() {
  const [query, setQuery] = useState('');
  const [area, setArea] = useState<string>('All Locations');
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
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
          .limit(6),
      ]);

      if (catRes.data) setCategories(catRes.data as Category[]);
      if (bizRes.data) setFeatured(bizRes.data as Business[]);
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
    <div className="space-y-12 pb-8">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-vendora-navy via-[#0D3B8E] to-vendora-blue text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-white/15 text-blue-100 px-3 py-1 rounded-full mb-4">
              <MapPin className="w-3.5 h-3.5" />
              UniPort • Choba • Port Harcourt
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Discover Great Businesses Around You.
            </h1>
            <p className="text-blue-100 text-base sm:text-lg mt-4 max-w-2xl">
              Find trusted local shops, products, and services. Compare options and connect directly with vendors on WhatsApp.
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleSearch}
              className="mt-8 bg-white rounded-2xl p-2 shadow-2xl flex flex-col sm:flex-row gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search restaurants, laptop repair, sneakers..."
                  className="w-full pl-11 pr-4 py-3 text-vendora-navy placeholder-slate-400 text-sm sm:text-base rounded-xl focus:outline-none"
                />
              </div>

              <div className="relative sm:w-48 border-t sm:border-t-0 sm:border-l border-slate-200">
                <MapPin className="w-4 h-4 text-vendora-blue absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full pl-9 pr-3 py-3 text-sm font-medium text-vendora-navy bg-transparent rounded-xl focus:outline-none cursor-pointer"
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
                className="bg-vendora-blue hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors cursor-pointer shrink-0"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-vendora-navy">
            Popular Categories
          </h2>
          <Link
            to="/search"
            className="text-sm font-semibold text-vendora-blue hover:underline inline-flex items-center gap-1"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {categories.map((cat) => {
            const Icon = (cat.icon && ICON_MAP[cat.icon]) || Store;
            return (
              <Link
                key={cat.id}
                to={`/search?category=${cat.slug}`}
                className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm hover:shadow-md hover:border-vendora-blue/40 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-vendora-soft text-vendora-blue flex items-center justify-center mb-3 group-hover:bg-vendora-blue group-hover:text-white transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-vendora-navy">{cat.name}</h3>
              </Link>
            );
          })}
          {!loading && categories.length === 0 && (
            <p className="col-span-full text-sm text-slate-500">
              No categories found yet. Run <code className="bg-white px-1.5 py-0.5 rounded">supabase/schema.sql</code> in Supabase to seed categories.
            </p>
          )}
        </div>
      </section>

      {/* Featured & Approved Businesses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-vendora-navy">
            Featured Businesses
          </h2>
          <Link
            to="/search"
            className="text-sm font-semibold text-vendora-blue hover:underline inline-flex items-center gap-1"
          >
            Explore all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-44 bg-white rounded-2xl border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : featured.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featured.map((biz) => (
              <Link
                key={biz.id}
                to={`/business/${biz.slug}`}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col"
              >
                <div className={`h-2 ${biz.is_featured ? 'bg-vendora-amber' : 'bg-vendora-blue'}`} />
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-vendora-navy flex items-center gap-1.5">
                        {biz.name}
                        {biz.is_verified && (
                          <CheckCircle2 className="w-4 h-4 text-vendora-emerald shrink-0" />
                        )}
                      </h3>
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
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-vendora-blue">
                    <span>View Profile & Products</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
            <Store className="w-10 h-10 text-vendora-blue mx-auto mb-3 opacity-80" />
            <h3 className="text-lg font-bold text-vendora-navy">
              Be one of the first businesses on Vendora!
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Approved businesses around UniPort, Choba, and Port Harcourt will appear right here.
            </p>
            <Link
              to="/auth?mode=business"
              className="inline-flex items-center gap-2 mt-5 bg-vendora-blue hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors"
            >
              List Your Business Free
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </section>

      {/* Business Owner CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-vendora-navy rounded-3xl p-8 sm:p-10 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Own a business in Port Harcourt?
            </h2>
            <p className="text-blue-200 mt-2 max-w-xl text-sm sm:text-base">
              Create your free Vendora storefront, showcase your products, and reach thousands of students and residents directly on WhatsApp.
            </p>
          </div>
          <Link
            to="/auth?mode=business"
            className="bg-vendora-amber hover:bg-amber-500 text-vendora-navy font-bold px-6 py-3 rounded-xl transition-colors shrink-0 inline-flex items-center gap-2"
          >
            Join as a Vendor
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
