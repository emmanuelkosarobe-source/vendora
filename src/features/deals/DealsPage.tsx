import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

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
  } | null;
}

export function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDeals() {
      const { data, error } = await supabase
        .from('deals')
        .select('*, businesses(name, slug)')
        .eq('is_active', true)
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
      <div className="max-w-6xl mx-auto px-4 py-12 text-center text-gray-500">
        Loading today&apos;s deals...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#0A2540]">Today&apos;s Deals</h1>
        <p className="text-gray-600 mt-1">
          Verified discounts and promos from businesses around UniPort and Port Harcourt.
        </p>
      </div>

      {deals.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
          <p className="text-gray-600">No active deals right now. Check back soon!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
                className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition"
              >
                <div className="relative h-44 bg-gray-100">
                  {deal.image_url ? (
                    <img
                      src={deal.image_url}
                      alt={deal.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                      No image
                    </div>
                  )}
                  {discount > 0 && (
                    <span className="absolute top-3 right-3 bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                      -{discount}% OFF
                    </span>
                  )}
                </div>

                <div className="p-4">
                  <p className="text-xs font-medium text-[#1D64EC] mb-1">
                    {deal.businesses?.name ?? 'Local Vendor'}
                  </p>
                  <h2 className="text-lg font-semibold text-[#0A2540]">{deal.title}</h2>
                  {deal.description && (
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {deal.description}
                    </p>
                  )}

                  <div className="flex items-baseline gap-2 mt-4">
                    <span className="text-xl font-bold text-[#0A2540]">
                      ₦{Number(deal.deal_price).toLocaleString()}
                    </span>
                    <span className="text-sm text-gray-400 line-through">
                      ₦{Number(deal.original_price).toLocaleString()}
                    </span>
                  </div>

                  {deal.expires_at && (
                    <p className="text-xs text-gray-500 mt-2">
                      Ends {new Date(deal.expires_at).toLocaleDateString()}
                    </p>
                  )}

                  <Link
                    to={`/business/${deal.businesses?.slug ?? deal.business_id}`}
                    style={{ backgroundColor: '#1D64EC' }}
                    className="mt-4 block text-center w-full hover:opacity-90 text-white text-sm font-medium py-2 rounded-lg transition-opacity"
                  >
                    View Vendor
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
