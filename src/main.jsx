import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import DoctorSignup from './pages/DoctorSignup.jsx';
import DoctorVerification from './pages/DoctorVerification.jsx';
import DoctorSubscriptionManagement from './pages/DoctorSubscriptionManagement.jsx';
import DoctorPricing from './pages/DoctorPricing.jsx';
import PaymentCheckout from './pages/PaymentCheckout.jsx';
import PharmacyPortal from './pages/PharmacyPortal.jsx';
import QABoard from './components/QABoard.jsx';
import FAQ from './components/FAQ.jsx';
import HealthBlog from './components/HealthBlog.jsx';
import ExpertQA from './components/ExpertQA.jsx';
import { Suspense, lazy } from 'react';
import LoadingSpinner from './components/ui/LoadingSpinner.jsx';
const DoctorAI = lazy(() => import('./pages/DoctorAI.jsx'));
const DoctorDirectory = lazy(() => import('./pages/DoctorDirectory.jsx'));
const DoctorProfile = lazy(() => import('./pages/DoctorProfile.jsx'));
const HealthCommunity = lazy(() => import('./components/HealthCommunity.jsx'));
const AffiliateDashboard = lazy(() => import('./components/AffiliateDashboard.jsx'));
const SubscriptionPlans = lazy(() => import('./components/SubscriptionPlans.jsx'));
const EnhancedDoctorPanel = lazy(() => import('./components/EnhancedDoctorPanel.jsx'));
const DoctorDashboardComponent = lazy(() => import('./components/DoctorDashboard.jsx'));
import { AuthProvider } from './contexts/AuthContext.jsx';
import ProtectedRoute from './components/Auth/ProtectedRoute.jsx';
import ToastConfig from './components/Toast/ToastConfig.jsx';
import DoctorSubscriptionSetup from './pages/DoctorSubscriptionSetup.jsx';
import SubscriptionSuccess from './pages/SubscriptionSuccess.jsx';
import MySubscription from './pages/MySubscription.jsx';
import Layout from './components/Layout.jsx';
import DesignSystem from './pages/DesignSystem.jsx';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 30000,
    },
  },
});

function AnimatedRoutes() {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={<div className="flex items-center justify-center py-10"><LoadingSpinner /></div>}>
      <Routes location={location} key={location.pathname}>
          <Route path='/' element={<App />} />
          <Route path='/login' element={<Layout variant="marketing"><Login /></Layout>} />
          <Route path='/register' element={<Layout variant="marketing"><Register /></Layout>} />
          <Route path='/doctor' element={
            <ProtectedRoute>
              <Layout><DoctorAI /></Layout>
            </ProtectedRoute>
          } />

          {/* Doctor pricing */}
          <Route path='/pricing' element={<Layout variant="marketing"><DoctorPricing /></Layout>} />
          <Route path='/subscription/success' element={<Layout variant="marketing"><SubscriptionSuccess /></Layout>} />
          <Route path='/my-subscription' element={
            <ProtectedRoute>
              <Layout><MySubscription /></Layout>
            </ProtectedRoute>
          } />

          {/* Doctor onboarding and dashboard */}
          <Route path='/signup' element={<Layout variant="marketing"><DoctorSignup /></Layout>} />
          <Route path='/doctor/verify' element={
            <ProtectedRoute>
              <Layout><DoctorVerification /></Layout>
            </ProtectedRoute>
          } />
          <Route path='/doctor/subscription' element={
            <ProtectedRoute>
              <Layout><DoctorSubscriptionManagement /></Layout>
            </ProtectedRoute>
          } />
          <Route path='/doctor/subscription-setup' element={
            <ProtectedRoute>
              <Layout><DoctorSubscriptionSetup /></Layout>
            </ProtectedRoute>
          } />

          {/* Payment checkout */}
          <Route path='/pay/checkout' element={
            <ProtectedRoute>
              <Layout><PaymentCheckout /></Layout>
            </ProtectedRoute>
          } />

          {/* Pharmacy portal */}
          <Route path='/pharmacy/portal' element={
            <ProtectedRoute>
              <Layout><PharmacyPortal /></Layout>
            </ProtectedRoute>
          } />

          {/* Doctor directory */}
          <Route path='/doctors' element={<Layout variant="marketing"><DoctorDirectory /></Layout>} />
          <Route path='/doctors/:id' element={<Layout variant="marketing"><DoctorProfile /></Layout>} />

          {/* Dashboard */}
          <Route path='/dashboard' element={
            <ProtectedRoute>
              <Layout><DoctorDashboardComponent /></Layout>
            </ProtectedRoute>
          } />

          {/* Vision consultation temporarily disabled for build */}

          {/* Community */}
          <Route path='/community' element={
            <ProtectedRoute>
              <Layout><HealthCommunity /></Layout>
            </ProtectedRoute>
          } />



          {/* Affiliate */}
          <Route path='/affiliate' element={
            <ProtectedRoute>
              <Layout><AffiliateDashboard /></Layout>
            </ProtectedRoute>
          } />

          {/* Subscription Plans */}
          <Route path='/subscriptions' element={
            <ProtectedRoute>
              <Layout><SubscriptionPlans /></Layout>
            </ProtectedRoute>
          } />

          {/* Enhanced Doctor Panel */}
          <Route path='/doctor-panel' element={
            <ProtectedRoute>
              <Layout><EnhancedDoctorPanel /></Layout>
            </ProtectedRoute>
          } />


          {/* Q&A Board */}
          <Route path='/qa' element={<Layout variant="marketing"><QABoard /></Layout>} />

          {/* Educational Content */}
          <Route path='/faq' element={<Layout variant="marketing"><FAQ type="patients" /></Layout>} />
          <Route path='/faq/doctors' element={<Layout variant="marketing"><FAQ type="doctors" /></Layout>} />
          <Route path='/blog' element={<Layout variant="marketing"><HealthBlog /></Layout>} />
          <Route path='/expert-qa' element={<Layout variant="marketing"><ExpertQA /></Layout>} />

          {/* Design System Reference */}
          <Route path='/design-system' element={<DesignSystem />} />

      </Routes>
      </Suspense>
    </AnimatePresence>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <AnimatedRoutes />
            <ToastConfig />
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  </React.StrictMode>
)
