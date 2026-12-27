import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Check, Sparkles, Zap, Store, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { supabase } from '../../lib/supabase';

declare global {
  interface Window {
    PaystackPop?: {
      setup: (options: {
        key: string;
        email: string;
        amount: number; // in kobo
        currency?: string;
        ref?: string;
        metadata?: Record<string, unknown>;
        callback: (response: { reference: string }) => void;
        onClose: () => void;
      }) => { openIframe: () => void };
    };
  }
}

interface Plan {
  id: 'free' | 'growth' | 'premium';
  name: string;
  priceNaira: number;
  period: string;
  tagline: string;
  icon: typeof Store;
  featured?: boolean;
  features: string[];
}

const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    priceNaira: 0,
    period: 'forever',
    tagline: 'Get your business listed and discovered around UniPort.',
    icon: Store,
    features: [
      'Public business storefront page',
      'Direct WhatsApp & Call buttons',
      'Google Maps location preview',
      'Up to 5 products or services',
      'Basic storefront QR code',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    priceNaira: 3000,
    period: '/month',
    tagline: 'Stand out in search and turn more visitors into buyers.',
    icon: Zap,
    featured: true,
    features: [
      'Everything in Free',
      'Priority Verified badge review',
      'Up to 25 products or services',
      'Post unlimited Today’s Deals & Promos',
      'Full profile views, WhatsApp & call analytics',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    priceNaira: 7500,
    period: '/month',
    tagline: 'Maximum visibility across the homepage and search results.',
    icon: Sparkles,
    features: [
      'Everything in Growth',
      'Featured placement on Homepage & Search',
      'Highlighted Amber storefront accent',
      'Unlimited products & services',
      'Dedicated promo & onboarding support',
    ],
  },
];

export function PricingPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const reason = searchParams.get('reason');
  const currentPlanParam = searchParams.get('plan') || 'free';

  const [processingPlan, setProcessingPlan] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleUpgrade = (plan: Plan) => {
    setError(null);
    setSuccess(null);

    if (plan.id === 'free') {
      navigate(user ? '/owner' : '/auth?mode=business');
      return;
    }

    if (!user || !user.email) {
      navigate('/auth?mode=business');
      return;
    }

    const publicKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;
    if (!publicKey) {
      setError('Paystack public key is not configured yet. Add VITE_PAYSTACK_PUBLIC_KEY to your .env file.');
      return;
    }

    if (!window.PaystackPop) {
      setError('Paystack checkout script failed to load. Please refresh the page and try again.');
      return;
    }

    setProcessingPlan(plan.id);

    try {
      const handler = window.PaystackPop.setup({
        key: publicKey.trim(),
        email: user.email,
        amount: plan.priceNaira * 100, // kobo
        currency: 'NGN',
        ref: `FND-${plan.id.toUpperCase()}-${Date.now()}`,
        metadata: {
          user_id: user.id,
          plan: plan.id,
          full_name: profile?.full_name || '',
        },
        callback: function (response) {
          void (async () => {
            try {
              const { error: updErr } = await supabase
                .from('businesses')
                .update({
                  plan: plan.id,
                  is_featured: plan.id === 'premium',
                  plan_updated_at: new Date().toISOString(),
                })
                .eq('owner_id', user.id);

              if (updErr) throw updErr;

              setSuccess(
                `Payment successful (${response.reference})! Your business is now on the ${plan.name} plan.`
              );
            } catch (err: any) {
              setError(
                err.message ||
                  `Payment received (${response.reference}), but we couldn't update your plan automatically.`
              );
            } finally {
              setProcessingPlan(null);
            }
          })();
        },
        onClose: () => {
          setProcessingPlan(null);
        },
      });

      handler.openIframe();
    } catch (err: any) {
      setError(err.message || 'Could not launch Paystack checkout. Please try again.');
      setProcessingPlan(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-24 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span
          style={{ backgroundColor: '#F59E0B', color: '#0A2540' }}
          className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full"
        >
          Plans for Vendors
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0A2540]">
          Grow your business on Findora
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          Start free and upgrade anytime to unlock featured placement, deals, and more customer reach around UniPort.
        </p>
      </div>

      {reason === 'product_limit' && (
        <div className="max-w-xl mx-auto flex items-start gap-2.5 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
          <Sparkles className="w-4 h-4 mt-0.5 shrink-0 text-[#F59E0B]" />
          <span>
            You&apos;ve reached your <strong className="capitalize">{currentPlanParam}</strong> plan product limit. Upgrade below to list more products and reach more customers.
          </span>
        </div>
      )}

      {error && (
        <div className="max-w-xl mx-auto flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="max-w-xl mx-auto flex items-start gap-2.5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">{success}</p>
            <Link to="/owner" className="underline text-xs mt-1 inline-block">
              Go to Business Dashboard →
            </Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {PLANS.map((plan) => {
          const Icon = plan.icon;
          const isFeatured = Boolean(plan.featured);
          return (
            <div
              key={plan.id}
              className={`bg-white rounded-2xl border p-6 sm:p-8 flex flex-col justify-between shadow-sm transition-shadow hover:shadow-md ${
                isFeatured ? 'border-2 border-[#1D64EC] relative' : 'border-slate-200'
              }`}
            >
              {isFeatured && (
                <span
                  style={{ backgroundColor: '#1D64EC' }}
                  className="absolute -top-3 left-1/2 -translate-x-1/2 text-white text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full"
                >
                  Most Popular
                </span>
              )}

              <div>
                <div className="flex items-center gap-2.5 mb-4">
                  <div
                    style={{ backgroundColor: isFeatured ? '#EFF6FF' : '#F8FAFC' }}
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-[#1D64EC]"
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-extrabold text-[#0A2540]">{plan.name}</h2>
                </div>

                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-3xl sm:text-4xl font-extrabold text-[#0A2540]">
                    ₦{plan.priceNaira.toLocaleString()}
                  </span>
                  <span className="text-sm text-slate-500 font-medium">{plan.period}</span>
                </div>

                <p className="text-sm text-slate-600 mb-6">{plan.tagline}</p>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={processingPlan !== null}
                onClick={() => handleUpgrade(plan)}
                style={{
                  backgroundColor:
                    plan.id === 'premium'
                      ? '#F59E0B'
                      : plan.id === 'growth'
                        ? '#1D64EC'
                        : '#0A2540',
                  color: plan.id === 'premium' ? '#0A2540' : '#FFFFFF',
                }}
                className="w-full py-3 rounded-xl text-sm font-bold hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
              >
                {processingPlan === plan.id
                  ? 'Opening Paystack...'
                  : plan.id === 'free'
                    ? 'Start Free'
                    : `Upgrade to ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>

      <p className="text-center text-xs text-slate-500">
        Payments are processed securely via Paystack. Need help? Contact the Findora team from your dashboard.
      </p>
    </div>
  );
}
