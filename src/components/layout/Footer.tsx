import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer
      style={{ backgroundColor: '#0A2540' }}
      className="text-blue-100 mt-16 pb-20 md:pb-8"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <Link to="/" className="inline-flex items-center">
              <img
                src="/findora-logo.png"
                alt="Findora"
                className="h-12 sm:h-14 w-auto object-contain"
              />
            </Link>

            <p className="text-sm text-blue-200/90 mt-4 max-w-xs leading-relaxed">
              Connecting customers with trusted local businesses, products, and services across UniPort, Choba, and Port Harcourt.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Explore
            </h3>
            <ul className="space-y-2 text-sm text-blue-200">
              <li><Link to="/search" className="hover:text-white transition-colors">Find Businesses</Link></li>
              <li><Link to="/deals" className="hover:text-white transition-colors">Today&apos;s Deals</Link></li>
              <li><Link to="/pricing" className="hover:text-white transition-colors">Pricing &amp; Plans</Link></li>
              <li><Link to="/auth?mode=business" className="hover:text-white transition-colors">List Your Business</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Platform
            </h3>
            <ul className="space-y-2 text-sm text-blue-200">
              <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li className="text-blue-200/80">Choba, Port Harcourt, Rivers State</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 text-xs text-blue-200/70 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} Findora. All rights reserved.</span>
          <span>Discover. Connect. Grow.</span>
        </div>
      </div>
    </footer>
  );
}
