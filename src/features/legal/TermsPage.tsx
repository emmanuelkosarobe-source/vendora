import { Link } from 'react-router-dom';
import { ArrowLeft, FileText } from 'lucide-react';

export function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-24 space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-vendora-blue hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-10 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-vendora-blue flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-vendora-navy">Terms of Service</h1>
            <p className="text-xs text-slate-500">Last updated: December 2026</p>
          </div>
        </div>

        <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
          <p>
            By accessing or using <strong>Findora</strong>, you agree to these terms. Please read them carefully.
          </p>

          <h2 className="text-base font-bold text-vendora-navy pt-2">1. Platform Purpose</h2>
          <p>
            Findora is a local discovery directory connecting customers with businesses around the University of Port Harcourt, Choba, and Port Harcourt. All transactions, deliveries, and agreements happen directly between customers and vendors.
          </p>

          <h2 className="text-base font-bold text-vendora-navy pt-2">2. Business Listings</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Vendors must provide accurate business information, real pricing, and valid contact details.</li>
            <li>All new listings are reviewed by an admin before going live.</li>
            <li>Illegal, fraudulent, or misleading listings will be rejected or removed without notice.</li>
          </ul>

          <h2 className="text-base font-bold text-vendora-navy pt-2">3. User Conduct</h2>
          <p>
            Do not misuse the platform, post spam reviews, impersonate another business, or attempt to disrupt the service.
          </p>

          <h2 className="text-base font-bold text-vendora-navy pt-2">4. Liability</h2>
          <p>
            Findora does not guarantee the quality, safety, or availability of any product or service listed by third-party vendors. Always verify details directly with the business before making payment.
          </p>
        </div>
      </div>
    </div>
  );
}
