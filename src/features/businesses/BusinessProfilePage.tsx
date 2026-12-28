import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Phone,
  MessageCircle,
  Share2,
  ShoppingBag,
  Store,
  Check,
  ExternalLink,
  ShieldCheck,
  Star,
  Clock,
  Heart,
  QrCode,
  X,
  Download,
} from 'lucide-react';
import { BusinessReviews } from '../../components/BusinessReviews';
import { ImageLightbox } from '../../components/ImageLightbox';
import { useAuth } from '../auth/AuthContext';
import { supabase } from '../../lib/supabase';
import { trackEvent } from '../../lib/analytics';
import { buildWhatsAppLink, formatNaira } from '../../lib/utils';
import type { Business, Product } from '../../types/database';

type BusinessWithMedia = Business & {
  google_maps_url?: string | null;
  owner_id?: string | null;
  logo_url?: string | null;
  banner_url?: string | null;
  opening_hours?: string | null;
  instagram_url?: string | null;
  facebook_url?: string | null;
};

type ProfileTab = 'all' | 'products' | 'reviews';

export function BusinessProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [business, setBusiness] = useState<BusinessWithMedia | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<ProfileTab>('all');
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showQr, setShowQr] = useState(false);

  useEffect(() => {
    async function loadBusiness() {
      if (!slug) return;
      setLoading(true);
      const { data: biz } = await supabase
        .from('businesses')
        .select('*, category:categories(*)')
        .eq('slug', slug)
        .single();

      if (biz) {
        const typedBiz = biz as BusinessWithMedia;
        setBusiness(typedBiz);
        trackEvent(typedBiz.id, 'profile_view');

        // Save to Recently Viewed for the homepage strip
        try {
          const key = 'findora_recent_businesses';
          const existing = JSON.parse(localStorage.getItem(key) || '[]');
          const next = [
            {
              id: typedBiz.id,
              slug: typedBiz.slug,
              name: typedBiz.name,
              area: typedBiz.area,
              logo_url: typedBiz.logo_url || null,
            },
            ...existing.filter((item: { id: string }) => item.id !== typedBiz.id),
          ].slice(0, 8);
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          // ignore storage errors
        }

        const { data: items } = await supabase
          .from('products')
          .select('*')
          .eq('business_id', typedBiz.id)
          .order('created_at', { ascending: false });

        if (items) setProducts(items as Product[]);
      }
      setLoading(false);
    }

    loadBusiness();
  }, [slug]);

  useEffect(() => {
    async function checkSaved() {
      if (!user || !business) {
        setIsSaved(false);
        return;
      }
      const { data } = await supabase
        .from('saved_businesses')
        .select('id')
        .eq('user_id', user.id)
        .eq('business_id', business.id)
        .maybeSingle();
      setIsSaved(Boolean(data));
    }
    checkSaved();
  }, [user, business]);

  const handleToggleSave = async () => {
    if (!business) return;
    if (!user) {
      navigate('/auth');
      return;
    }
    setSaving(true);
    if (isSaved) {
      await supabase
        .from('saved_businesses')
        .delete()
        .eq('user_id', user.id)
        .eq('business_id', business.id);
      setIsSaved(false);
    } else {
      await supabase.from('saved_businesses').insert({
        user_id: user.id,
        business_id: business.id,
      });
      setIsSaved(true);
    }
    setSaving(false);
  };

  const handleShare = async () => {
    if (!business) return;
    trackEvent(business.id, 'share_click');
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: business.name, text: business.short_description, url });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-3 sm:px-6 py-6 space-y-4">
        <div className="h-52 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 animate-pulse" />
        <div className="h-32 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 animate-pulse" />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-14 text-center">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8">
          <Store className="w-9 h-9 text-slate-400 mx-auto mb-2.5" />
          <h1 className="text-lg font-bold text-[#0A2540] dark:text-white">Business not found</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            This listing may have been removed or is pending approval.
          </p>
          <Link
            to="/search"
            style={{ backgroundColor: '#1D64EC' }}
            className="inline-block mt-5 text-white text-xs font-semibold px-4 py-2 rounded-lg hover:opacity-90 transition-opacity"
          >
            Browse Businesses
          </Link>
        </div>
      </div>
    );
  }

  const profileUrl = window.location.href;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(
    profileUrl
  )}`;

  const waUrl = buildWhatsAppLink(
    business.whatsapp,
    `Hello ${business.name}, I found your business on Findora and would like to make an enquiry.`
  );

  const hasMapLink = Boolean(business.google_maps_url?.trim());
  const mapsLink = business.google_maps_url?.trim() || '';
  const mapQuery = `${business.name}, ${business.address}, ${business.area}, ${business.city}`;
  const embedMapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  const isOwner =
    user && (business.owner_id === user.id || profile?.role === 'business_owner');
  const isAdmin = profile?.role === 'admin';

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/search"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D64EC] dark:text-blue-400 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Search
        </Link>

        <div className="flex items-center gap-1.5">
          {isOwner && (
            <Link
              to="/owner"
              style={{ backgroundColor: '#1D64EC' }}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-white px-3 py-1.5 rounded-lg hover:opacity-90 transition-opacity"
            >
              <Store className="w-3 h-3" />
              Manage Business
            </Link>
          )}
          {isAdmin && (
            <Link
              to="/admin"
              style={{ backgroundColor: '#F59E0B', color: '#0A2540' }}
              className="inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1.5 rounded-lg hover:opacity-90 transition-opacity"
            >
              <ShieldCheck className="w-3 h-3" />
              Admin Panel
            </Link>
          )}
        </div>
      </div>

      {/* Compact Facebook-Style Profile Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        {/* Cover Banner (Clickable) */}
        <div
          onClick={() =>
            business.banner_url &&
            setLightbox({ src: business.banner_url, alt: `${business.name} cover` })
          }
          className={`relative h-36 sm:h-48 w-full ${business.banner_url ? 'cursor-pointer' : ''}`}
          style={{
            background: business.is_featured
              ? 'linear-gradient(135deg, #0A2540 0%, #1D64EC 60%, #F59E0B 100%)'
              : 'linear-gradient(135deg, #0A2540 0%, #1D64EC 100%)',
          }}
        >
          {business.banner_url && (
            <img
              src={business.banner_url}
              alt={`${business.name} cover`}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/25 to-transparent pointer-events-none" />
        </div>

        <div className="px-4 sm:px-6 pb-4">
          {/* Centered Overlapping Circular Logo (Facebook Mobile Style) */}
          <div className="flex flex-col items-center text-center -mt-12 sm:-mt-14 relative z-10">
            <button
              type="button"
              onClick={() =>
                business.logo_url &&
                setLightbox({ src: business.logo_url, alt: `${business.name} logo` })
              }
              className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-white dark:border-slate-900 bg-white dark:bg-slate-800 shadow-md overflow-hidden flex items-center justify-center shrink-0 ${
                business.logo_url ? 'cursor-pointer' : 'cursor-default'
              }`}
            >
              {business.logo_url ? (
                <img
                  src={business.logo_url}
                  alt={`${business.name} logo`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-blue-50 dark:bg-slate-800 flex items-center justify-center text-[#1D64EC]">
                  <Store className="w-10 h-10" />
                </div>
              )}
            </button>

            <div className="mt-2.5 flex items-center justify-center gap-1.5 flex-wrap">
              <h1 className="text-lg sm:text-2xl font-extrabold text-[#0A2540] dark:text-white">
                {business.name}
              </h1>
              {business.is_verified && (
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-[#10B981] shrink-0" />
              )}
              {business.is_featured && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                  Featured
                </span>
              )}
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {business.category?.name || 'Local Business'} • {business.area} • {products.length} products
            </p>

            {/* Tight Action Buttons Row */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 mt-3.5 w-full max-w-lg">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent(business.id, 'whatsapp_click')}
                style={{ backgroundColor: '#10B981' }}
                className="flex-1 min-w-[105px] inline-flex items-center justify-center gap-1.5 hover:opacity-90 text-white text-xs font-semibold py-2 px-3 rounded-lg transition-opacity"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp
              </a>
              <a
                href={`tel:${business.phone}`}
                onClick={() => trackEvent(business.id, 'call_click')}
                style={{ backgroundColor: '#1D64EC' }}
                className="flex-1 min-w-[85px] inline-flex items-center justify-center gap-1.5 hover:opacity-90 text-white text-xs font-semibold py-2 px-3 rounded-lg transition-opacity"
              >
                <Phone className="w-3.5 h-3.5" />
                Call
              </a>
              <button
                type="button"
                onClick={handleToggleSave}
                disabled={saving}
                title={isSaved ? 'Remove from saved' : 'Save business'}
                className={`inline-flex items-center justify-center gap-1 text-xs font-semibold py-2 px-3 rounded-lg transition-colors cursor-pointer ${
                  isSaved
                    ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                    : 'text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
                {isSaved ? 'Saved' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => setShowQr(true)}
                title="Show QR code"
                className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 py-2 px-2.5 rounded-lg transition-colors cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                QR
              </button>
              <button
                type="button"
                onClick={handleShare}
                title="Share business"
                className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 py-2 px-2.5 rounded-lg transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Share'}
              </button>
            </div>
          </div>

          {/* Compact Tabs (Facebook-style) */}
          <div className="flex items-center gap-1.5 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            {([
              { id: 'all', label: 'All' },
              { id: 'products', label: `Products (${products.length})` },
              { id: 'reviews', label: 'Reviews' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full cursor-pointer transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-[#1D64EC] dark:text-blue-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* At a Glance Card */}
      {activeTab === 'all' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-4 space-y-2.5">
          <h2 className="text-sm font-extrabold text-[#0A2540] dark:text-white">At a glance</h2>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {business.description || business.short_description}
          </p>
          <div className="space-y-1.5 pt-1 text-xs text-slate-600 dark:text-slate-400">
            <p className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#1D64EC] shrink-0" />
              <span>
                {business.address}, {business.area}, {business.city}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#1D64EC] shrink-0" />
              <span>{business.phone}</span>
            </p>
            {business.opening_hours && (
              <p className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#1D64EC] shrink-0" />
                <span>{business.opening_hours}</span>
              </p>
            )}
          </div>

          {(business.instagram_url || business.facebook_url) && (
            <div className="flex flex-wrap items-center gap-2 pt-2">
              {business.instagram_url && (
                <a
                  href={business.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-pink-50 dark:bg-pink-950/50 text-pink-700 dark:text-pink-300 border border-pink-200 dark:border-pink-800 hover:opacity-90 transition-opacity"
                >
                  Instagram
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {business.facebook_url && (
                <a
                  href={business.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#1D64EC] dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:opacity-90 transition-opacity"
                >
                  Facebook
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          )}
        </div>
      )}

      {/* Location Map Card — only shown when the business added a Google Maps link */}
      {activeTab === 'all' && hasMapLink && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#1D64EC]" />
              <h2 className="text-sm font-extrabold text-[#0A2540] dark:text-white">Location</h2>
            </div>
            <a
              href={mapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D64EC] dark:text-blue-400 hover:underline"
            >
              Open in Google Maps
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
            <iframe
              title={`${business.name} location`}
              width="100%"
              height="220"
              style={{ border: 0 }}
              loading="lazy"
              src={embedMapUrl}
            />
          </div>
        </div>
      )}

      {/* Compact Products & Services Catalogue (Jumia-style 2-col mobile grid) */}
      {(activeTab === 'all' || activeTab === 'products') && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-4 space-y-3">
          <div className="flex items-center gap-1.5">
            <ShoppingBag className="w-4 h-4 text-[#1D64EC]" />
            <h2 className="text-sm font-extrabold text-[#0A2540] dark:text-white">Products &amp; Services</h2>
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {products.map((item) => {
                const imgUrl = (item as Product & { image_url?: string | null }).image_url;
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between bg-white dark:bg-slate-950"
                  >
                    {imgUrl && (
                      <button
                        type="button"
                        onClick={() => setLightbox({ src: imgUrl, alt: item.name })}
                        className="w-full aspect-square overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer block"
                      >
                        <img
                          src={imgUrl}
                          alt={item.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform"
                        />
                      </button>
                    )}
                    <div className="p-2.5 flex flex-col justify-between flex-1">
                      <div>
                        <h3 className="text-xs font-bold text-[#0A2540] dark:text-white line-clamp-2 leading-snug">
                          {item.name}
                        </h3>
                        {item.description && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                            {item.description}
                          </p>
                        )}
                      </div>
                      <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1">
                        <span className="text-xs sm:text-sm font-extrabold text-[#0A2540] dark:text-white">
                          {formatNaira(item.price)}
                        </span>
                        <a
                          href={buildWhatsAppLink(
                            business.whatsapp,
                            `Hello ${business.name}, I'm interested in "${item.name}" (${formatNaira(item.price)}) from Findora.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => trackEvent(business.id, 'product_view', item.id)}
                          className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline shrink-0"
                        >
                          Enquire →
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              This business hasn&apos;t added any products or services yet. Use WhatsApp or Call above to ask about availability.
            </p>
          )}
        </div>
      )}

      {/* Reviews */}
      {(activeTab === 'all' || activeTab === 'reviews') && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-4">
          <BusinessReviews businessId={business.id} ownerId={business.owner_id} />
        </div>
      )}

      {/* QR Code Modal */}
      {showQr && (
        <div
          onClick={() => setShowQr(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 w-full max-w-xs text-center shadow-2xl relative"
          >
            <button
              type="button"
              onClick={() => setShowQr(false)}
              aria-label="Close QR code"
              className="absolute top-3 right-3 p-1 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-sm font-extrabold text-[#0A2540] dark:text-white">{business.name}</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Scan to open this storefront on Findora
            </p>
            <div className="my-4 p-3 bg-slate-50 rounded-xl border border-slate-200 inline-block">
              <img
                src={qrUrl}
                alt={`${business.name} QR code`}
                className="w-48 h-48 mx-auto rounded-lg"
              />
            </div>
            <a
              href={qrUrl}
              download={`${business.slug}-qr.png`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ backgroundColor: '#1D64EC' }}
              className="w-full inline-flex items-center justify-center gap-1.5 text-white text-xs font-semibold py-2.5 rounded-lg hover:opacity-90 transition-opacity"
            >
              <Download className="w-3.5 h-3.5" />
              Save / Open QR Image
            </a>
          </div>
        </div>
      )}

      {/* Full-Screen Photo Lightbox */}
      <ImageLightbox
        src={lightbox?.src || null}
        alt={lightbox?.alt}
        onClose={() => setLightbox(null)}
      />
    </div>
  );
}
