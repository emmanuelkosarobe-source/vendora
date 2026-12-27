import { Link } from 'react-router-dom';
import { ArrowLeft, Shield } from 'lucide-react';

export function PrivacyPage() {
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
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-vendora-navy">Privacy Policy</h1>
            <p className="text-xs text-slate-500">Last updated: December 2026</p>
          </div>
        </div>

        <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
          <p>
            Welcome to <strong>Findora</strong>. Your privacy matters to us. This policy explains what information we collect and how we use it when you browse or list a business on Findora.
          </p>

          <h2 className="text-base font-bold text-vendora-navy pt-2">1. Information We Collect</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Account details such as your full name, email address, and account role (Customer or Business Owner).</li>
            <li>Public business listing details submitted by vendors (business name, description, phone/WhatsApp number, address, optional Google Maps link, product photos, and deals).</li>
            <li>Basic anonymous interaction counts (such as profile views, WhatsApp clicks, and call clicks) to help business owners understand their reach.</li>
          </ul>

          <h2 className="text-base font-bold text-vendora-navy pt-2">2. How We Use Your Information</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>To create and manage your Findora account and authenticate logins (including Google Sign-In).</li>
            <li>To display approved business listings, products, and deals to customers around UniPort, Choba, and Port Harcourt.</li>
            <li>To send essential account emails such as email verification and password reset links.</li>
          </ul>

          <h2 className="text-base font-bold text-vendora-navy pt-2">3. Data Security & Sharing</h2>
          <p>
            We do not sell your personal information. Data is stored securely using Supabase with row-level access controls. Public business contact details are intentionally displayed so customers can reach vendors directly via phone or WhatsApp.
          </p>

          <h2 className="text-base font-bold text-vendora-navy pt-2">4. Your Choices</h2>
          <p>
            You can update your profile name or business listing at any time from your account dashboard. If you want your account or listing removed, contact the Findora team.
          </p>
        </div>
      </div>
    </div>
  );
}
