import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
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
} from 'lucide-react';
import { BusinessReviews } from '../../components/BusinessReviews';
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
};

export function BusinessProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, profile } = useAuth();
  const [business, setBusiness] = useState<BusinessWithMedia | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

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
        setBusiness(biz as BusinessWithMedia);
        trackEvent(biz.id, 'profile_view');

        const { data: items } = await supabase
          .from('products')
          .select('*')
          .eq('business_id', biz.id)
          .order('created_at', { ascending: false });

        if (items) setProducts(items as Product[]);
      }
      setLoading(false);
    }

    loadBusiness();
  }, [slug]);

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
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="h-64 bg-white rounded-2xl border border-slate-200 animate-pulse mb-6" />
        <div className="h-40 bg-white rounded-2xl border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl border border-slate-200 p-10">
          <Store className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h1 className="text-xl font-bold text-[#0A2540]">Business not found</h1>
          <p className="text-sm text-slate-500 mt-1">
            This listing may have been removed or is pending approval.
          </p>
          <Link
            to="/search"
            style={{ backgroundColor: '#1D64EC' }}
            className="inline-block mt-6 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:opacity-90 transition-opacity"
          >
            Browse Businesses
          </Link>
        </div>
      </div>
    );
  }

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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/search"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D64EC] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Search
        </Link>

        <div className="flex items-center gap-2">
          {isOwner && (
            <Link
              to="/owner"
              style={{ backgroundColor: '#1D64EC' }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white px-3.5 py-2 rounded-xl hover:opacity-90 transition-opacity"
            >
              <Store className="w-3.5 h-3.5" />
              Manage Business
            </Link>
          )}
          {isAdmin && (
            <Link
              to="/admin"
              style={{ backgroundColor: '#F59E0B', color: '#0A2540' }}
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl hover:opacity-90 transition-opacity"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin Panel
            </Link>
          )}
        </div>
      </div>

      {/* Header Card with Facebook-style Cover Banner & Overlapping Logo */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Cover Banner */}
        <div
          className="relative h-48 sm:h-64 w-full"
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
          {/* Subtle bottom gradient for polish */}
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />
        </div>

        <div className="px-6 sm:px-8 pb-6 sm:pb-8">
          {/* Overlapping Logo + Quick Action Buttons */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-14 sm:-mt-16 mb-4 relative z-10">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl border-4 border-white bg-white shadow-md overflow-hidden flex items-center justify-center shrink-0">
              {business.logo_url ? (
                <img
                  src={business.logo_url}
                  alt={`${business.name} logo`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-blue-50 flex items-center justify-center text-[#1D64EC]">
                  <Store className="w-12 h-12" />
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 self-start sm:self-end">
              {hasMapLink && (
                <a
                  href={mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D64EC] bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-xl transition-colors"
                >
                  <MapPin className="w-4 h-4" />
                  Map
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}

              <button
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
                {copied ? 'Link Copied' : 'Share'}
              </button>
            </div>
          </div>

          {/* Business Title & Details */}
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2540]">
                {business.name}
              </h1>
              {business.is_verified && (
                <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Verified
                </span>
              )}
            </div>
            <p className="text-sm font-medium text-slate-500 mt-1">
              {business.category?.name || 'Local Business'}
            </p>
            <p className="text-sm text-slate-600 mt-2 inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#1D64EC] shrink-0" />
              {business.address}, {business.area}, {business.city}
            </p>
          </div>

          <p className="text-sm sm:text-base text-slate-700 mt-5 leading-relaxed">
            {business.description || business.short_description}
          </p>

          {/* Direct Contact Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6 pt-6 border-t border-slate-100">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent(business.id, 'whatsapp_click')}
              style={{ backgroundColor: '#10B981' }}
              className="flex items-center justify-center gap-2 hover:opacity-90 text-white font-semibold py-3 rounded-xl shadow-sm transition-opacity"
            >
              <MessageCircle className="w-5 h-5" />
              Chat on WhatsApp
            </a>
            <a
              href={`tel:${business.phone}`}
              onClick={() => trackEvent(business.id, 'call_click')}
              style={{ backgroundColor: '#0A2540' }}
              className="flex items-center justify-center gap-2 hover:opacity-90 text-white font-semibold py-3 rounded-xl shadow-sm transition-opacity"
            >
              <Phone className="w-5 h-5" />
              Call {business.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Location Map Card — only shown when the business added a Google Maps link */}
      {hasMapLink && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#1D64EC]" />
              <h2 className="text-xl font-bold text-[#0A2540]">Location</h2>
            </div>
            <a
              href={mapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D64EC] hover:underline"
            >
              Open in Google Maps
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <iframe
              title={`${business.name} location`}
              width="100%"
              height="260"
              style={{ border: 0 }}
              loading="lazy"
              src={embedMapUrl}
            />
          </div>
        </div>
      )}

      {/* Products & Services Catalogue */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="flex items-center gap-2 mb-6">
          <ShoppingBag className="w-5 h-5 text-[#1D64EC]" />
          <h2 className="text-xl font-bold text-[#0A2540]">Products &amp; Services</h2>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((item) => {
              const imgUrl = (item as Product & { image_url?: string | null }).image_url;
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between bg-slate-50/50"
                >
                  {imgUrl && (
                    <img
                      src={imgUrl}
                      alt={item.name}
                      className="w-full h-44 object-cover border-b border-slate-200"
                    />
                  )}
                  <div className="p-4 flex flex-col justify-between flex-1">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-[#0A2540]">{item.name}</h3>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${
                            item.is_available
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {item.is_available ? 'Available' : 'Out of stock'}
                        </span>
                      </div>
                      {item.description && (
                        <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">{item.description}</p>
                      )}
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-200/80 flex items-center justify-between">
                      <span className="text-base font-extrabold text-[#1D64EC]">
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
                        className="text-xs font-semibold text-emerald-600 hover:underline"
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
          <p className="text-sm text-slate-500">
            This business hasn&apos;t added any products or services yet. Use WhatsApp or Call above to ask about availability.
          </p>
        )}
        <BusinessReviews businessId={business.id} />
      </div>
    </div>
  );
}
