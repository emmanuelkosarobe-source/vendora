import { BusinessReviews } from '../../components/BusinessReviews';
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
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { trackEvent } from '../../lib/analytics';
import { buildWhatsAppLink, formatNaira } from '../../lib/utils';
import type { Business, Product } from '../../types/database';

export function BusinessProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const [business, setBusiness] = useState<Business | null>(null);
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
        setBusiness(biz as Business);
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
        <div className="h-56 bg-white rounded-2xl border border-slate-200 animate-pulse mb-6" />
        <div className="h-40 bg-white rounded-2xl border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl border border-slate-200 p-10">
          <Store className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h1 className="text-xl font-bold text-vendora-navy">Business not found</h1>
          <p className="text-sm text-slate-500 mt-1">
            This listing may have been removed or is pending approval.
          </p>
          <Link
            to="/search"
            className="inline-block mt-6 bg-vendora-blue text-white text-sm font-semibold px-5 py-2.5 rounded-xl"
          >
            Browse Businesses
          </Link>
        </div>
      </div>
    );
  }

  const waUrl = buildWhatsAppLink(
    business.whatsapp,
    `Hello ${business.name}, I found your business on Vendora and would like to make an enquiry.`
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Link
        to="/search"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-vendora-blue hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Search
      </Link>

      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className={`h-3 ${business.is_featured ? 'bg-vendora-amber' : 'bg-vendora-blue'}`} />
        <div className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-vendora-navy">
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
                <MapPin className="w-4 h-4 text-vendora-blue shrink-0" />
                {business.address}, {business.area}, {business.city}
              </p>
            </div>

            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-slate-700 bg-vendora-soft hover:bg-blue-100 px-4 py-2 rounded-xl transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-vendora-emerald" /> : <Share2 className="w-4 h-4" />}
              {copied ? 'Link Copied' : 'Share'}
            </button>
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
              className="flex items-center justify-center gap-2 bg-vendora-emerald hover:bg-emerald-600 text-white font-semibold py-3 rounded-xl shadow-sm transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              Chat on WhatsApp
            </a>
            <a
              href={`tel:${business.phone}`}
              onClick={() => trackEvent(business.id, 'call_click')}
              className="flex items-center justify-center gap-2 bg-vendora-navy hover:bg-[#0D3B8E] text-white font-semibold py-3 rounded-xl shadow-sm transition-colors"
            >
              <Phone className="w-5 h-5" />
              Call {business.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Products & Services Catalogue */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="flex items-center gap-2 mb-6">
          <ShoppingBag className="w-5 h-5 text-vendora-blue" />
          <h2 className="text-xl font-bold text-vendora-navy">Products & Services</h2>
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
                        <h3 className="font-bold text-vendora-navy">{item.name}</h3>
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
                      <span className="text-base font-extrabold text-vendora-blue">
                        {formatNaira(item.price)}
                      </span>
                      <a
                        href={buildWhatsAppLink(
                          business.whatsapp,
                          `Hello ${business.name}, I'm interested in "${item.name}" (${formatNaira(item.price)}) from Vendora.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent(business.id, 'product_view', item.id)}
                        className="text-xs font-semibold text-vendora-emerald hover:underline"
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
