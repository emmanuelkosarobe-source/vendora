import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, X, ArrowRight } from 'lucide-react';

interface UpgradePromptBannerProps {
  plan?: string | null;
  cooldownDays?: number;
}

const STORAGE_KEY = 'findora_upgrade_banner_dismissed_at';

export function UpgradePromptBanner({ plan, cooldownDays = 3 }: UpgradePromptBannerProps) {
  const [visible, setVisible] = useState(false);

  const normalizedPlan = (plan || 'free').toLowerCase();

  useEffect(() => {
    // Never show to Premium businesses
    if (normalizedPlan === 'premium') {
      setVisible(false);
      return;
    }

    try {
      const lastDismissed = localStorage.getItem(STORAGE_KEY);
      if (!lastDismissed) {
        setVisible(true);
        return;
      }

      const elapsedMs = Date.now() - Number(lastDismissed);
      const cooldownMs = cooldownDays * 24 * 60 * 60 * 1000;
      setVisible(elapsedMs >= cooldownMs);
    } catch {
      setVisible(true);
    }
  }, [normalizedPlan, cooldownDays]);

  const handleDismiss = () => {
    try {
      localStorage.setItem(STORAGE_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  const isFree = normalizedPlan === 'free';

  return (
    <div
      style={{ backgroundColor: '#0A2540' }}
      className="relative rounded-2xl p-4 sm:p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
    >
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss offer"
        className="absolute top-3 right-3 p-1 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex items-start gap-3 pr-6 sm:pr-0">
        <div
          style={{ backgroundColor: '#F59E0B', color: '#0A2540' }}
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
        >
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <p className="text-sm font-bold">
            {isFree
              ? 'Get more customers with Findora Growth'
              : 'Unlock Homepage Featured placement'}
          </p>
          <p className="text-xs text-blue-200 mt-0.5">
            {isFree
              ? 'List up to 25 products, post unlimited deals, and get priority verification.'
              : 'Upgrade to Premium for unlimited products, Amber highlight, and top search spots.'}
          </p>
        </div>
      </div>

      <Link
        to="/pricing"
        style={{ backgroundColor: '#F59E0B', color: '#0A2540' }}
        className="inline-flex items-center justify-center gap-1.5 text-xs font-bold px-4 py-2.5 rounded-xl hover:opacity-90 transition-opacity shrink-0"
      >
        View Offers
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
