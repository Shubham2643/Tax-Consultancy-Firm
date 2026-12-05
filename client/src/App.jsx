import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { io } from 'socket.io-client';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import NotificationConsent from './components/NotificationConsent';
import Home from './pages/Home';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import WhatsAppWidget from './components/WhatsAppWidget';
import ComplianceTicker from './components/ComplianceTicker';
import { dispatchSocketSync } from './utils/realtimeSync';
import './App.css';

// Dynamically split pages to optimize initial bundle load
const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const Contact = lazy(() => import('./pages/Contact'));
const Blog = lazy(() => import('./pages/Blog'));
const FAQ = lazy(() => import('./pages/FAQ'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'));
const BlogDetail = lazy(() => import('./pages/BlogDetail'));
const Calculators = lazy(() => import('./pages/Calculators'));
const ComplianceCalendar = lazy(() => import('./pages/ComplianceCalendar'));
const Pricing = lazy(() => import('./pages/Pricing'));
const Careers = lazy(() => import('./pages/Careers'));
const TermsConditions = lazy(() => import('./pages/TermsConditions'));
const RefundPolicy = lazy(() => import('./pages/RefundPolicy'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
const Methodology = lazy(() => import('./pages/Methodology'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Portal = lazy(() => import('./pages/Portal'));
const Admin = lazy(() => import('./pages/Admin'));
const OAuthCallback = lazy(() => import('./pages/OAuthCallback'));
const NotFound = lazy(() => import('./pages/NotFound'));


function App() {
  const { user } = useAuth();
  const [toasts, setToasts] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    // Connect to backend Socket.io server
    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000');
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('🔌 Connected to Socket.io backend server');
      const token = localStorage.getItem('authToken');
      if (token) {
        socket.emit('authenticate', token);
      }
    });

    const addToast = (message) => {
      const id = Date.now();
      setToasts((prev) => [...prev, { id, message }]);
      
      // Auto-remove toast after 4.5 seconds
      setTimeout(() => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
      }, 4500);
    };

    const SOCKET_EVENT_TOASTS = {
      inquiry_received: (data) => data?.message,
      inquiry_updated: (data) => data?.message,
      inquiry_status_changed: (inq) => `Filing status updated to "${inq.status}" for ${inq.service || 'General Inquiry'}`,
      inquiry_deleted: () => null,
      inquiry_comment_added: () => 'New comment reply posted on inquiry discussion thread.',
      invoice_created: (inv) => `A new invoice (${inv.invoiceNumber}) of ₹${inv.amount} has been generated.`,
      invoice_paid: (inv) => `Invoice #${inv.invoiceNumber} (₹${inv.amount}) marked as Paid.`,
      invoice_deleted: () => null,
      consultation_booked: (booking) => `New consultation session requested for ${booking.serviceType}.`,
      consultation_updated: () => null,
      consultation_status_changed: (booking) => `Appointment slot status updated to "${booking.status}" on ${new Date(booking.date).toLocaleDateString('en-IN')}`,
      document_uploaded: (doc) => `New client document uploaded: "${doc.originalName || doc.fileName}"`,
      document_updated: () => null,
      document_status_changed: (doc) => `Document "${doc.originalName || doc.fileName}" has been ${doc.status} by auditor.`,
      document_deleted: () => null,
    };

    Object.entries(SOCKET_EVENT_TOASTS).forEach(([eventName, formatToast]) => {
      socket.on(eventName, (payload) => {
        dispatchSocketSync(eventName, payload);
        const toastMsg = formatToast(payload);
        if (toastMsg) addToast(toastMsg);
      });
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  // Dynamically re-authenticate or de-authenticate socket on user login/logout
  useEffect(() => {
    if (!socketRef.current) return;
    const token = localStorage.getItem('authToken');
    if (user && token) {
      socketRef.current.emit('authenticate', token);
    } else if (!user && socketRef.current.connected) {
      socketRef.current.emit('deauthenticate');
    }
  }, [user]);

  const location = useLocation();
  const isFullPageLayout = 
    location.pathname.startsWith('/admin') || 
    location.pathname.startsWith('/portal') ||
    location.pathname.startsWith('/auth/') ||
    location.pathname === '/login' ||
    location.pathname === '/register';

  return (
    <div className="app">
      <ScrollToTop />
      {!isFullPageLayout && <Navbar />}
      {!isFullPageLayout && <ComplianceTicker />}
      
      {/* Real-time Toast Alerts */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast-alert">
            <div className="toast-icon">
              <i className="fas fa-bell"></i>
            </div>
            <div className="toast-text">{toast.message}</div>
          </div>
        ))}
      </div>

      <main className={isFullPageLayout ? "" : "main-content"}>
        <Suspense fallback={
          <div className="container py-5 text-center" style={{ minHeight: '50vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="skeleton skeleton-title" style={{ width: '200px', height: '24px' }}></div>
          </div>
        }>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/services/:id" element={<ServiceDetail />} />
            <Route path="/methodology" element={<Methodology />} />
            <Route path="/delivery-protocol" element={<Methodology />} />
            <Route path="/calculators" element={<Calculators />} />
            <Route path="/tax-tools" element={<Calculators />} />
            <Route path="/compliance-calendar" element={<ComplianceCalendar />} />
            <Route path="/due-dates" element={<ComplianceCalendar />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/retainers" element={<Pricing />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/join-our-team" element={<Careers />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:id" element={<BlogDetail />} />
            <Route path="/faqs" element={<FAQ />} />
            <Route path="/terms-conditions" element={<TermsConditions />} />
            <Route path="/refund-policy" element={<RefundPolicy />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-of-service" element={<TermsOfService />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/portal" element={<ProtectedRoute><Portal /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute requiredRole="admin"><Admin /></ProtectedRoute>} />
            <Route path="/auth/google/callback" element={<OAuthCallback />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      
      {!isFullPageLayout && <WhatsAppWidget />}
      {!isFullPageLayout && <NotificationConsent />}
      {!isFullPageLayout && <Footer />}
    </div>
  );
}

const RootApp = () => (
  <AuthProvider>
    <App />
  </AuthProvider>
);

export default RootApp;
