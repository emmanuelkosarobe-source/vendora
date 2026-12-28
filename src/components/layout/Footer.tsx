import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer
      style={{ backgroundColor: '#0A2540' }}
      className="text-blue-100 mt-8 pb-20 md:pb-4"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {/* Brand */}
          <div className="col-span-2 md:col-span-2">
            <Link to="/" className="inline-flex items-center">
              <img
                src="/findora-logo.png"
                alt="Findora"
                className="h-8 sm:h-9 w-auto object-contain"
              />
            </Link>
            <p className="text-[11px] sm:text-xs text-blue-200/85 mt-2 max-w-xs leading-relaxed">
              Trusted local businesses, products, and services across UniPort, Choba, and Port Harcourt.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-[11px] font-bold text-white uppercase tracking-wider mb-2">
              Explore
            </h3>
            <ul className="space-y-1.5 text-xs text-blue-200">
              <li>
                <Link to="/search" className="hover:text-white transition-colors">
                  Find Businesses
                </Link>
              </li>
              <li>
                <Link to="/deals" className="hover:text-white transition-colors">
                  Today&apos;s Deals
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-white transition-colors">
                  Pricing &amp; Plans
                </Link>
              </li>
              <li>
                <Link to="/auth?mode=business" className="hover:text-white transition-colors">
                  List Your Business
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h3 className="text-[11px] font-bold text-white uppercase tracking-wider mb-2">
              Platform
            </h3>
            <ul className="space-y-1.5 text-xs text-blue-200">
              <li>
                <Link to="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li className="text-blue-200/75 text-[11px]">
                Choba, Port Harcourt
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-5 pt-3.5 text-[11px] text-blue-200/70 flex flex-col sm:flex-row items-center justify-between gap-1.5">
          <span>© {new Date().getFullYear()} Findora. All rights reserved.</span>
          <span>Discover. Connect. Grow.</span>
        </div>
      </div>
    </footer>
  );
}
