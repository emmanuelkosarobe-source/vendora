import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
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
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatNaira, slugify, UNIPORT_AREAS } from '../../lib/utils';
import { useAuth } from '../auth/AuthContext';
import { ImageUpload } from '../../components/ImageUpload';
import type { Business, Category, Product } from '../../types/database';

export function OwnerDashboard() {
  const { user } = useAuth();
  const [business, setBusiness] = useState<Business | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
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
  const [logoUrl, setLogoUrl] = useState<string>('');
  const [bannerUrl, setBannerUrl] = useState<string>('');

  // Product form state
  const [pName, setPName] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pType, setPType] = useState<'product' | 'service'>('product');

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
      const b = bizRes.data as Business & { logo_url?: string | null; banner_url?: string | null };
      setBusiness(b);
      setName(b.name);
      setCategoryId(b.category_id);
      setShortDesc(b.short_description);
      setDescription(b.description || '');
      setPhone(b.phone);
      setWhatsapp(b.whatsapp);
      setAddress(b.address);
      setArea(b.area);
      setLogoUrl(b.logo_url || '');
      setBannerUrl(b.banner_url || '');

      const [prodRes, evtRes] = await Promise.all([
        supabase.from('products').select('*').eq('business_id', b.id).order('created_at', { ascending: false }),
        supabase.from('business_events').select('event_type').eq('business_id', b.id),
      ]);

      if (prodRes.data) setProducts(prodRes.data as Product[]);
      if (evtRes.data) {
        setStats({
          views: evtRes.data.filter((e) => e.event_type === 'profile_view').length,
          whatsapp: evtRes.data.filter((e) => e.event_type === 'whatsapp_click').length,
          calls: evtRes.data.filter((e) => e.event_type === 'call_click').length,
        });
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleSaveBusiness = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setSuccess(null);
    setSaving(true);

    try {
      if (business) {
        const { error: updErr } = await supabase
          .from('businesses')
          .update({
            name: name.trim(),
            category_id: categoryId,
            short_description: shortDesc.trim(),
            description: description.trim() || null,
            phone: phone.trim(),
            whatsapp: whatsapp.trim(),
            address: address.trim(),
            area,
            logo_url: logoUrl || null,
            banner_url: bannerUrl || null,
          })
          .eq('id', business.id);
        if (updErr) throw updErr;
        setSuccess('Business profile updated!');
      } else {
        const slug = `${slugify(name)}-${Math.floor(1000 + Math.random() * 9000)}`;
        const { error: insErr } = await supabase.from('businesses').insert({
          owner_id: user.id,
          category_id: categoryId,
          name: name.trim(),
          slug,
          short_description: shortDesc.trim(),
          description: description.trim() || null,
          phone: phone.trim(),
          whatsapp: whatsapp.trim(),
          address: address.trim(),
          area,
          logo_url: logoUrl || null,
          banner_url: bannerUrl || null,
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
      is_available: true,
    });

    if (insErr) {
      setError(insErr.message);
    } else {
      setPName('');
      setPPrice('');
      setPDesc('');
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

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="h-40 bg-white rounded-2xl border border-slate-200 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-vendora-navy">
            Business Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage your Vendora storefront, products, and real customer engagement.
          </p>
        </div>

        {business && (
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${
                business.status === 'approved'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              {business.status === 'approved' ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <Clock className="w-3.5 h-3.5" />
              )}
              {business.status.toUpperCase()}
            </span>
            <Link
              to={`/business/${business.slug}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-vendora-blue hover:underline"
            >
              View Public Page <ExternalLink className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>

      {/* Real Analytics Cards */}
      {business && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-sm font-medium">
              <span>Profile Views</span>
              <Eye className="w-4 h-4 text-vendora-blue" />
            </div>
            <p className="text-3xl font-extrabold text-vendora-navy mt-2">{stats.views}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-sm font-medium">
              <span>WhatsApp Clicks</span>
              <MessageCircle className="w-4 h-4 text-vendora-emerald" />
            </div>
            <p className="text-3xl font-extrabold text-vendora-navy mt-2">{stats.whatsapp}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-sm font-medium">
              <span>Phone Calls</span>
              <Phone className="w-4 h-4 text-vendora-amber" />
            </div>
            <p className="text-3xl font-extrabold text-vendora-navy mt-2">{stats.calls}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Business Profile Form */}
      <form
        onSubmit={handleSaveBusiness}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4"
      >
        <div className="flex items-center gap-2 mb-2">
          <Store className="w-5 h-5 text-vendora-blue" />
          <h2 className="text-lg font-bold text-vendora-navy">
            {business ? 'Edit Business Profile' : 'Register Your Business'}
          </h2>
        </div>

        {/* Image Uploads */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-4 border-b border-slate-100">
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Business Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Bella Bites Restaurant"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-vendora-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-vendora-blue"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="08012345678"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-vendora-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">WhatsApp Number</label>
            <input
              type="tel"
              required
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="08012345678"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-vendora-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Area</label>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-vendora-blue"
            >
              {UNIPORT_AREAS.filter((a) => a !== 'All Locations').map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Street Address</label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. Along East-West Road, Choba"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-vendora-blue"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Short Description</label>
          <input
            type="text"
            required
            maxLength={140}
            value={shortDesc}
            onChange={(e) => setShortDesc(e.target.value)}
            placeholder="One sentence summarizing what you offer..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-vendora-blue"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Full Description (Optional)
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Share more about your business, opening hours, delivery options..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-vendora-blue"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-vendora-blue hover:bg-blue-700 disabled:opacity-60 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition-colors cursor-pointer"
        >
          {saving ? 'Saving...' : business ? 'Save Changes' : 'Submit Business for Approval'}
        </button>
      </form>

      {/* Products & Services Manager */}
      {business && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
          <h2 className="text-lg font-bold text-vendora-navy">Products & Services</h2>

          <form onSubmit={handleAddProduct} className="grid grid-cols-1 sm:grid-cols-12 gap-3 pb-5 border-b border-slate-100">
            <input
              type="text"
              required
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              placeholder="Item name (e.g. Jollof Rice Combo)"
              className="sm:col-span-4 px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-vendora-blue"
            />
            <input
              type="number"
              required
              min="0"
              value={pPrice}
              onChange={(e) => setPPrice(e.target.value)}
              placeholder="Price (₦)"
              className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-vendora-blue"
            />
            <select
              value={pType}
              onChange={(e) => setPType(e.target.value as 'product' | 'service')}
              className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-vendora-blue"
            >
              <option value="product">Product</option>
              <option value="service">Service</option>
            </select>
            <input
              type="text"
              value={pDesc}
              onChange={(e) => setPDesc(e.target.value)}
              placeholder="Short note (optional)"
              className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-vendora-blue"
            />
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 bg-vendora-emerald hover:bg-emerald-600 text-white font-semibold py-2 rounded-xl text-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </form>

          {products.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {products.map((item) => (
                <div key={item.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-vendora-navy text-sm">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {formatNaira(item.price)} • {item.type}
                      {item.description ? ` — ${item.description}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleAvailability(item)}
                      className={`text-xs font-semibold px-3 py-1 rounded-full cursor-pointer transition-colors ${
                        item.is_available
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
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
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No products or services added yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
