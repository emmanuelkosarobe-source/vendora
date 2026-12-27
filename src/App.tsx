import { PricingPage } from './features/pricing/PricingPage';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './features/auth/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { Footer } from './components/layout/Footer';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { ProtectedRoute } from './components/guards/ProtectedRoute';
import { AuthPage } from './features/auth/AuthPage';
import { ResetPasswordPage } from './features/auth/ResetPasswordPage';
import { HomePage } from './features/discovery/HomePage';
import { SearchPage } from './features/discovery/SearchPage';
import { BusinessProfilePage } from './features/businesses/BusinessProfilePage';
import { OwnerDashboard } from './features/owner/OwnerDashboard';
import { AdminDashboard } from './features/admin/AdminDashboard';
import { DealsPage } from './features/deals/DealsPage';
import { ProfilePage } from './features/profile/ProfilePage';
import { PrivacyPage } from './features/legal/PrivacyPage';
import { TermsPage } from './features/legal/TermsPage';

const queryClient = new QueryClient();

function PlaceholderPage({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center">
      <div className="bg-white rounded-2xl border border-slate-200 p-10">
        <h1 className="text-2xl font-bold text-vendora-navy">{title}</h1>
        <p className="text-sm text-slate-500 mt-2">{desc}</p>
        <Link to="/" className="inline-block mt-6 text-sm font-semibold text-vendora-blue hover:underline">
          ← Return Home
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col bg-vendora-soft text-vendora-navy">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/business/:slug" element={<BusinessProfilePage />} />
                <Route path="/deals" element={<DealsPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/owner"
                  element={
                    <ProtectedRoute allowedRoles={['business_owner', 'admin']}>
                      <OwnerDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="*"
                  element={
                    <PlaceholderPage
                      title="Page Not Found"
                      desc="The page you're looking for doesn't exist."
                    />
                  }
                />
              </Routes>
            </main>
            <Footer />
            <MobileBottomNav />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
