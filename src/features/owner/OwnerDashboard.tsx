import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Store,
  Plus,
  Trash2,
  Eye,
  MessageCircle,
  Phone,
  CheckCircle2,
  Clock,
  ExternalLink,
  AlertCircle,
  Tag,
  Sparkles,
  Package,
  LayoutDashboard,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatNaira, slugify, UNIPORT_AREAS } from '../../lib/utils';
import { useAuth } from '../auth/AuthContext';
import { ImageUpload } from '../../components/ImageUpload';
import { VendorQRCode } from '../../components/VendorQRCode';
import { UpgradePromptBanner } from '../pricing/UpgradePromptBanner';
import type { Business, Category, Product } from '../../types/database';

const PLAN_PRODUCT_LIMITS: Record<string, number> = {
  free: 5,
  growth: 25,
  premium: Infinity,
};

type TabId = 'overview' | 'products' | 'deals' | 'profile';

interface Deal {
  id: string;
  business_id: string;
  title: string;
  description: string | null;
  original_price: number;
  deal_price: number;
  image_url: string | null;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
}

type BusinessWithPlan = Business & {
  logo_url?: string | null;
  banner_url?: string | null;
  google_maps_url?: string | null;
  opening_hours?: string | null;
  instagram_url?: string | null;
  facebook_url?: string | null;
  plan?: string | null;
};

export function OwnerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [business, setBusiness] = useState<BusinessWithPlan | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [stats, setStats] = useState({ views: 0, whatsapp: 0, calls: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Business form state
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState<string>('Choba');
  const [openingHours, setOpeningHours] = useState('');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  const [logoUrl, setLogoUrl] = useState<string>('');
  const [bannerUrl, setBannerUrl] = useState<string>('');

  // Product form state
  const [pName, setPName] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pType, setPType] = useState<'product' | 'service'>('product');
  const [pImageUrl, setPImageUrl] = useState('');

  // Deal form state
  const [dTitle, setDTitle] = useState('');
  const [dOriginalPrice, setDOriginalPrice] = useState('');
  const [dDealPrice, setDDealPrice] = useState('');
  const [dDesc, setDDesc] = useState('');
  const [dExpiresAt, setDExpiresAt] = useState('');
  const [dImageUrl, setDImageUrl] = useState('');

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    const [catRes, bizRes] = await Promise.all([
      supabase.from('categories').select('*').eq('is_active', true).order('sort_order'),
      supabase.from('businesses').select('*').eq('owner_id', user.id).maybeSingle(),
    ]);

    if (catRes.data) {
      setCategories(catRes.data as Category[]);
      if (!categoryId && catRes.data.length > 0) setCategoryId(catRes.data[0].id);
    }

    if (bizRes.data) {
      const b = bizRes.data as BusinessWithPlan;
      setBusiness(b);
      setName(b.name);
      setCategoryId(b.category_id);
      setShortDesc(b.short_description);
      setDescription(b.description || '');
      setPhone(b.phone);
      setWhatsapp(b.whatsapp);
      setAddress(b.address);
      setArea(b.area);
      setOpeningHours(b.opening_hours || '');
      setGoogleMapsUrl(b.google_maps_url || '');
      setInstagramUrl(b.instagram_url || '');
      setFacebookUrl(b.facebook_url || '');
      setLogoUrl(b.logo_url || '');
      setBannerUrl(b.banner_url || '');

      const [prodRes, evtRes, dealRes] = await Promise.all([
        supabase.from('products').select('*').eq('business_id', b.id).order('created_at', { ascending: false }),
        supabase.from('business_events').select('event_type').eq('business_id', b.id),
        supabase.from('deals').select('*').eq('business_id', b.id).order('created_at', { ascending: false }),
      ]);

      if (prodRes.data) setProducts(prodRes.data as Product[]);
      if (dealRes.data) setDeals(dealRes.data as Deal[]);
      if (evtRes.data) {
        setStats({
          views: evtRes.data.filter((e) => e.event_type === 'profile_view').length,
          whatsapp: evtRes.data.filter((e) => e.event_type === 'whatsapp_click').length,
          calls: evtRes.data.filter((e) => e.event_type === 'call_click').length,
        });
      }
    } else {
      setActiveTab('profile');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const currentPlan = (business?.plan || 'free').toLowerCase();
  const maxProducts = PLAN_PRODUCT_LIMITS[currentPlan] ?? 5;
  const atProductLimit = products.length >= maxProducts;

  const handleSaveBusiness = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setSuccess(null);
    setSaving(true);

    try {
      const payload = {
        name: name.trim(),
        category_id: categoryId,
        short_description: shortDesc.trim(),
        description: description.trim() || null,
        phone: phone.trim(),
        whatsapp: whatsapp.trim(),
        address: address.trim(),
        area,
        opening_hours: openingHours.trim() || null,
        google_maps_url: googleMapsUrl.trim() || null,
        instagram_url: instagramUrl.trim() || null,
        facebook_url: facebookUrl.trim() || null,
        logo_url: logoUrl || null,
        banner_url: bannerUrl || null,
      };

      if (business) {
        const { error: updErr } = await supabase
          .from('businesses')
          .update(payload)
          .eq('id', business.id);
        if (updErr) throw updErr;
        setSuccess('Business profile updated!');
      } else {
        const slug = `${slugify(name)}-${Math.floor(1000 + Math.random() * 9000)}`;
        const { error: insErr } = await supabase.from('businesses').insert({
          owner_id: user.id,
          slug,
          ...payload,
          status: 'pending',
        });
        if (insErr) throw insErr;
        setSuccess('Business submitted! It will go live once approved by an admin.');
      }
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Could not save business.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!business) return;
    setError(null);
    setSuccess(null);

    if (products.length >= maxProducts) {
      navigate(`/pricing?reason=product_limit&plan=${currentPlan}`);
      return;
    }

    const priceNum = Number(pPrice);
    if (isNaN(priceNum) || priceNum < 0) {
      setError('Please enter a valid price.');
      return;
    }

    const { error: insErr } = await supabase.from('products').insert({
      business_id: business.id,
      name: pName.trim(),
      description: pDesc.trim() || null,
      price: priceNum,
      type: pType,
      image_url: pImageUrl || null,
      is_available: true,
    });

    if (insErr) {
      setError(insErr.message);
    } else {
      setPName('');
      setPPrice('');
      setPDesc('');
      setPImageUrl('');
      setSuccess('Product added to your storefront!');
      await loadData();
    }
  };

  const toggleAvailability = async (item: Product) => {
    await supabase
      .from('products')
      .update({ is_available: !item.is_available })
      .eq('id', item.id);
    await loadData();
  };

  const deleteProduct = async (id: string) => {
    await supabase.from('products').delete().eq('id', id);
    await loadData();
  };

  const handleAddDeal = async (e: FormEvent) => {
    e.preventDefault();
    if (!business) return;
    setError(null);
    setSuccess(null);

    const origNum = Number(dOriginalPrice);
    const dealNum = Number(dDealPrice);

    if (isNaN(origNum) || origNum <= 0 || isNaN(dealNum) || dealNum < 0) {
      setError('Please enter valid original and deal prices.');
      return;
    }
    if (dealNum >= origNum) {
      setError('Deal price should be lower than the original price.');
      return;
    }

    const { error: insErr } = await supabase.from('deals').insert({
      business_id: business.id,
      title: dTitle.trim(),
      description: dDesc.trim() || null,
      original_price: origNum,
      deal_price: dealNum,
      image_url: dImageUrl || null,
      expires_at: dExpiresAt ? new Date(dExpiresAt).toISOString() : null,
      is_active: true,
    });

    if (insErr) {
      setError(insErr.message);
    } else {
      setDTitle('');
      setDOriginalPrice('');
      setDDealPrice('');
      setDDesc('');
      setDExpiresAt('');
      setDImageUrl('');
      setSuccess("Deal posted! It is now live on Today's Deals.");
      await loadData();
    }
  };

  const toggleDealActive = async (deal: Deal) => {
    await supabase
      .from('deals')
      .update({ is_active: !deal.is_active })
      .eq('id', deal.id);
    await loadData();
  };

  const deleteDeal = async (id: string) => {
    await supabase.from('deals').delete().eq('id', id);
    await loadData();
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="h-36 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-5 pb-24 space-y-4">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#0A2540] dark:text-white">
            {business ? business.name : 'Set Up Your Business'}
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            {business && (
              <>
                <Link
                  to="/pricing"
                  className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#1D64EC] dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100"
                >
                  <Sparkles className="w-3 h-3" />
                  {currentPlan} Plan
                </Link>
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                    business.status === 'approved'
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                  }`}
                >
                  {business.status === 'approved' ? (
                    <CheckCircle2 className="w-3 h-3" />
                  ) : (
                    <Clock className="w-3 h-3" />
                  )}
                  {business.status}
                </span>
                <Link
                  to={`/business/${business.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D64EC] dark:text-blue-400 hover:underline ml-1"
                >
                  View Storefront <ExternalLink className="w-3 h-3" />
                </Link>
              </>
            )}
          </div>
        </div>

        {business && (
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            style={{ backgroundColor: '#10B981' }}
            className="inline-flex items-center justify-center gap-1.5 text-white font-bold px-4 py-2 rounded-xl text-xs sm:text-sm hover:opacity-90 transition-opacity cursor-pointer shrink-0 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Post Product
          </button>
        )}
      </div>

      {/* Occasional Upgrade Banner */}
      {business && <UpgradePromptBanner plan={business.plan} />}

      {/* Navigation Tabs */}
      {business && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'products', label: `Products (${products.length})`, icon: Package },
            { id: 'deals', label: `Deals (${deals.length})`, icon: Tag },
            { id: 'profile', label: 'Store Profile', icon: Store },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as TabId)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0A2540] dark:bg-[#1D64EC] text-white shadow-xs'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs sm:text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* TAB 1: OVERVIEW */}
      {business && activeTab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
                <span>Profile Views</span>
                <Eye className="w-4 h-4 text-[#1D64EC]" />
              </div>
              <p className="text-2xl font-extrabold text-[#0A2540] dark:text-white mt-1.5">{stats.views}</p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
                <span>WhatsApp Clicks</span>
                <MessageCircle className="w-4 h-4 text-[#10B981]" />
              </div>
              <p className="text-2xl font-extrabold text-[#0A2540] dark:text-white mt-1.5">{stats.whatsapp}</p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
                <span>Phone Calls</span>
                <Phone className="w-4 h-4 text-[#F59E0B]" />
              </div>
              <p className="text-2xl font-extrabold text-[#0A2540] dark:text-white mt-1.5">{stats.calls}</p>
            </div>
          </div>

          <VendorQRCode businessName={business.name} slug={business.slug} />
        </div>
      )}

      {/* TAB 2: PRODUCTS */}
      {business && activeTab === 'products' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#0A2540] dark:text-white">Products &amp; Services</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Add items customers can browse on your storefront.</p>
            </div>
            <span
              className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                atProductLimit
                  ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {products.length} / {maxProducts === Infinity ? '∞' : maxProducts} used
            </span>
          </div>

          {atProductLimit ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
              <div className="text-xs text-amber-900 dark:text-amber-200">
                <p className="font-bold">You&apos;ve reached your {currentPlan} plan product limit.</p>
                <p className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5">
                  Upgrade your plan to list more products and reach more customers around UniPort.
                </p>
              </div>
              <Link
                to={`/pricing?reason=product_limit&plan=${currentPlan}`}
                style={{ backgroundColor: '#F59E0B', color: '#0A2540' }}
                className="inline-flex items-center justify-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl hover:opacity-90 transition-opacity shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Upgrade Plan
              </Link>
            </div>
          ) : (
            <form onSubmit={handleAddProduct} className="space-y-3 pb-5 border-b border-slate-100 dark:border-slate-800">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <input
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="Item name (e.g. Jollof Rice Combo)"
                  className="sm:col-span-4 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
                />
                <input
                  type="number"
                  required
                  min="0"
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  placeholder="Price (₦)"
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
                />
                <select
                  value={pType}
                  onChange={(e) => setPType(e.target.value as 'product' | 'service')}
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm bg-white dark:bg-slate-950 text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
                >
                  <option value="product">Product</option>
                  <option value="service">Service</option>
                </select>
                <input
                  type="text"
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  placeholder="Short note (optional)"
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
                />
                <button
                  type="submit"
                  style={{ backgroundColor: '#10B981' }}
                  className="sm:col-span-2 inline-flex items-center justify-center gap-1 hover:opacity-90 text-white font-semibold py-2 rounded-xl text-xs sm:text-sm transition-opacity cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Post
                </button>
              </div>

              <div className="max-w-xs">
                <ImageUpload
                  label="Product Photo (Optional)"
                  folder="products"
                  value={pImageUrl}
                  onChange={(url) => setPImageUrl(url)}
                  aspect="square"
                />
              </div>
            </form>
          )}

          {products.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {products.map((item) => {
                const imgUrl = (item as Product & { image_url?: string | null }).image_url;
                return (
                  <div key={item.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5">
                      {imgUrl && (
                        <img
                          src={imgUrl}
                          alt={item.name}
                          className="w-11 h-11 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                        />
                      )}
                      <div>
                        <p className="font-bold text-[#0A2540] dark:text-white text-xs sm:text-sm">{item.name}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {formatNaira(item.price)} • {item.type}
                          {item.description ? ` — ${item.description}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleAvailability(item)}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full cursor-pointer transition-colors ${
                          item.is_available
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300'
                        }`}
                      >
                        {item.is_available ? 'In Stock' : 'Out of Stock'}
                      </button>
                      <button
                        onClick={() => deleteProduct(item.id)}
                        title="Delete item"
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">No products or services added yet.</p>
          )}
        </div>
      )}

      {/* TAB 3: DEALS */}
      {business && activeTab === 'deals' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-4 sm:p-5 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-red-500" />
              <h2 className="text-base font-bold text-[#0A2540] dark:text-white">Today&apos;s Deals &amp; Promos</h2>
            </div>
            <Link to="/deals" className="text-xs font-semibold text-[#1D64EC] dark:text-blue-400 hover:underline">
              View live deals →
            </Link>
          </div>

          <form onSubmit={handleAddDeal} className="space-y-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Deal Title</label>
                <input
                  type="text"
                  required
                  value={dTitle}
                  onChange={(e) => setDTitle(e.target.value)}
                  placeholder="e.g. Weekend Shawarma Combo"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Expiry Date (Optional)
                </label>
                <input
                  type="date"
                  value={dExpiresAt}
                  onChange={(e) => setDExpiresAt(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Original Price (₦)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={dOriginalPrice}
                  onChange={(e) => setDOriginalPrice(e.target.value)}
                  placeholder="e.g. 5000"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Discounted Deal Price (₦)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={dDealPrice}
                  onChange={(e) => setDDealPrice(e.target.value)}
                  placeholder="e.g. 3500"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Short Description (Optional)
              </label>
              <input
                type="text"
                value={dDesc}
                onChange={(e) => setDDesc(e.target.value)}
                placeholder="e.g. Includes free chilled drink. Valid for Choba deliveries."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
              />
            </div>

            <div className="max-w-sm">
              <ImageUpload
                label="Deal Photo (Optional)"
                folder="banners"
                value={dImageUrl}
                onChange={(url) => setDImageUrl(url)}
                aspect="wide"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded-xl text-xs sm:text-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Post Deal
            </button>
          </form>

          {deals.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {deals.map((deal) => {
                const discount =
                  deal.original_price > 0
                    ? Math.round(
                        ((deal.original_price - deal.deal_price) / deal.original_price) * 100
                      )
                    : 0;
                return (
                  <div key={deal.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2.5">
                    <div>
                      <p className="font-bold text-[#0A2540] dark:text-white text-xs sm:text-sm">
                        {deal.title}{' '}
                        {discount > 0 && (
                          <span className="ml-1 text-[10px] font-bold text-red-600 bg-red-50 dark:bg-red-950/60 dark:text-red-300 px-1.5 py-0.5 rounded-full">
                            -{discount}%
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-[#0A2540] dark:text-white">
                          {formatNaira(deal.deal_price)}
                        </span>{' '}
                        <span className="line-through">{formatNaira(deal.original_price)}</span>
                        {deal.expires_at
                          ? ` • Ends ${new Date(deal.expires_at).toLocaleDateString()}`
                          : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleDealActive(deal)}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full cursor-pointer transition-colors ${
                          deal.is_active
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300'
                        }`}
                      >
                                                {deal.is_active ? 'Active' : 'Paused'}
                      </button>
                      <button
                        onClick={() => deleteDeal(deal.id)}
                        title="Delete deal"
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">No deals posted yet.</p>
          )}
        </div>
      )}

      {/* TAB 4: STORE PROFILE */}
      {(!business || activeTab === 'profile') && (
        <form
          onSubmit={handleSaveBusiness}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-4 sm:p-5 space-y-5"
        >
          <div className="flex items-center gap-1.5">
            <Store className="w-4 h-4 text-[#1D64EC]" />
            <h2 className="text-base font-bold text-[#0A2540] dark:text-white">
              {business ? 'Edit Business Profile' : 'Register Your Business'}
            </h2>
          </div>

          {/* 1. Branding */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <ImageUpload
              label="Business Logo"
              folder="logos"
              value={logoUrl}
              onChange={(url) => setLogoUrl(url)}
              aspect="square"
            />
            <ImageUpload
              label="Cover Banner"
              folder="banners"
              value={bannerUrl}
              onChange={(url) => setBannerUrl(url)}
              aspect="wide"
            />
          </div>

          {/* 2. Basic Info & Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Business Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Bella Bites Restaurant"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm bg-white dark:bg-slate-950 text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 08030000000"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                WhatsApp Number
              </label>
              <input
                type="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="e.g. 08030000000"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Area / Location
              </label>
              <select
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm bg-white dark:bg-slate-950 text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
              >
                {UNIPORT_AREAS.filter((loc) => loc !== 'All Locations').map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Street Address
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. East-West Road, Choba"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Opening Hours (Optional)
              </label>
              <input
                type="text"
                value={openingHours}
                onChange={(e) => setOpeningHours(e.target.value)}
                placeholder="e.g. Mon–Sat: 8:00 AM – 8:00 PM"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
              />
            </div>
          </div>

          {/* 3. Links & Socials */}
          <div className="space-y-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Map &amp; Social Links (Optional)
            </h3>

            <div className="grid grid-cols-1 gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Google Maps Link
                  </label>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      [name, address, area, 'Port Harcourt'].filter(Boolean).join(', ')
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D64EC] dark:text-blue-400 hover:underline"
                  >
                    Open Maps <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <input
                  type="url"
                  value={googleMapsUrl}
                  onChange={(e) => setGoogleMapsUrl(e.target.value)}
                  placeholder="https://maps.google.com/?q=..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Instagram URL
                    </label>
                    <a
                      href="https://www.instagram.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-pink-600 dark:text-pink-400 hover:underline"
                    >
                      Open Instagram <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <input
                    type="url"
                    value={instagramUrl}
                    onChange={(e) => setInstagramUrl(e.target.value)}
                    placeholder="https://instagram.com/yourhandle"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Facebook URL
                    </label>
                    <a
                      href="https://www.facebook.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D64EC] dark:text-blue-400 hover:underline"
                    >
                      Open Facebook <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <input
                    type="url"
                    value={facebookUrl}
                    onChange={(e) => setFacebookUrl(e.target.value)}
                    placeholder="https://facebook.com/yourpage"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 4. Descriptions */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Short Description
              </label>
              <input
                type="text"
                required
                value={shortDesc}
                onChange={(e) => setShortDesc(e.target.value)}
                placeholder="One-line summary shown in search results"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Full Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell customers about your specialties, delivery options, and pricing..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            style={{ backgroundColor: '#1D64EC' }}
            className="hover:opacity-90 text-white font-semibold px-5 py-2.5 rounded-xl text-xs sm:text-sm transition-opacity cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Saving...' : business ? 'Save Changes' : 'Submit Business'}
          </button>
        </form>
      )}
    </div>
  );
}
