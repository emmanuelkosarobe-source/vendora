import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Tag, Clock } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { ImageLightbox } from '../../components/ImageLightbox';

interface Deal {
  id: string;
  business_id: string;
  title: string;
  description: string | null;
  original_price: number;
  deal_price: number;
  image_url: string | null;
  expires_at: string | null;
  businesses: {
    name: string;
    slug?: string;
    area?: string;
  } | null;
}

export function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    async function loadDeals() {
      const nowIso = new Date().toISOString();

      const { data, error } = await supabase
        .from('deals')
        .select('*, businesses(name, slug, area)')
        .eq('is_active', true)
        .or(`expires_at.is.null,expires_at.gt.${nowIso}`)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setDeals(data as Deal[]);
      }
      setLoading(false);
    }

    loadDeals();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-56 bg-white border border-slate-200 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 pb-20 space-y-4">
      <div className="flex items-center gap-2">
        <Tag className="w-5 h-5 text-red-600" />
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#0A2540]">Today&apos;s Deals</h1>
          <p className="text-xs text-slate-600">
            Active discounts and promos around UniPort and Port Harcourt.
          </p>
        </div>
      </div>

      {deals.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center">
          <p className="text-xs sm:text-sm text-slate-600">
            No active deals right now. Check back soon!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {deals.map((deal) => {
            const discount =
              deal.original_price > 0
                ? Math.round(
                    ((deal.original_price - deal.deal_price) / deal.original_price) * 100
                  )
                : 0;

            return (
              <div
                key={deal.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-square bg-slate-100 overflow-hidden">
                    {deal.image_url ? (
                      <button
                        type="button"
                        onClick={() =>
                          setLightbox({ src: deal.image_url!, alt: deal.title })
                        }
                        className="w-full h-full block cursor-pointer"
                      >
                        <img
                          src={deal.image_url}
                          alt={deal.title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform"
                        />
                      </button>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400 text-[11px]">
                        No image
                      </div>
                    )}
                    {discount > 0 && (
                      <span className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        -{discount}%
                      </span>
                    )}
                  </div>

                  <div className="p-2.5 space-y-1">
                    <p className="text-[10px] font-semibold text-[#1D64EC] truncate">
                      {deal.businesses?.name ?? 'Local Vendor'}
                      {deal.businesses?.area ? ` • ${deal.businesses.area}` : ''}
                    </p>
                    <h2 className="text-xs font-bold text-[#0A2540] line-clamp-2 leading-snug">
                      {deal.title}
                    </h2>
                    {deal.description && (
                      <p className="text-[11px] text-slate-500 line-clamp-2">
                        {deal.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-2.5 pb-2.5 pt-1">
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    <span className="text-sm font-extrabold text-[#0A2540]">
                      ₦{Number(deal.deal_price).toLocaleString()}
                    </span>
                    <span className="text-[11px] text-slate-400 line-through">
                      ₦{Number(deal.original_price).toLocaleString()}
                    </span>
                  </div>

                  {deal.expires_at && (
                    <p className="text-[10px] text-slate-500 mt-1 inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-500" />
                      Ends {new Date(deal.expires_at).toLocaleDateString()}
                    </p>
                  )}

                  <Link
                    to={`/business/${deal.businesses?.slug ?? deal.business_id}`}
                    style={{ backgroundColor: '#1D64EC' }}
                    className="mt-2.5 block text-center w-full hover:opacity-90 text-white text-[11px] font-semibold py-1.5 rounded-lg transition-opacity"
                  >
                    View Vendor
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ImageLightbox
        src={lightbox?.src || null}
        alt={lightbox?.alt}
        onClose={() => setLightbox(null)}
      />
    </div>
  );
}
