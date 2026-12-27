import "@/App.css";
import "./i18n";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { MessageCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

// Layout Components
import Header from "./components/Header";
import Footer from "./components/Footer";
import VisitorConsent from "./components/VisitorConsent";
import ScrollToTop from "./components/ScrollToTop";

// Auth Context
import { AuthProvider, useAuth } from "./contexts/AuthContext";

// Pages
import Home from "./pages/Home";
import AdminApp from "./admin/AdminApp";
import About from "./pages/About";
import Mahamana from "./pages/Mahamana";
import Objectives from "./pages/Objectives";
import Activities from "./pages/Activities";
import Gallery from "./pages/Gallery";
import Join from "./pages/Join";
import Donation from "./pages/donation";
import Contact from "./pages/Contact";
import News from "./pages/News";
import Blog from "./pages/Blog";
import BlogDetail from "./pages/BlogDetail";
import Events from "./pages/Events";
import EventDetail from "./pages/EventDetail";
import VideoTour from "./pages/VideoTour";
import Store from "./pages/Store";
import AuthPage from "./pages/AuthPage"; // Make sure this is imported!
import Privacy from "./pages/Privacy";

// ==========================================
// Protected Route Wrapper
// ==========================================
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Show a loading spinner while checking auth status
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#F4C430]"></div>
      </div>
    );
  }

  // If not logged in, redirect to login page
  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // If route requires admin but user is a regular client, redirect to home
  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
};

// ==========================================
// Main App Shell
// ==========================================
function Shell() {
  const location = useLocation();
  const admin = location.pathname.startsWith("/admin");
  const { t } = useTranslation();

  return (
    <>
      {/* Hide standard Header on Admin routes */}
      {!admin && <Header />}
      
      <main>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/mahamana" element={<Mahamana />} />
          <Route path="/objectives" element={<Objectives />} />
          <Route path="/activities" element={<Activities />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:slug" element={<EventDetail />} />
          <Route path="/news" element={<News />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogDetail />} />
          <Route path="/video-tour" element={<VideoTour />} />
          <Route path="/store" element={<Store />} />
          <Route path="/join" element={<Join />} />
          <Route path="/donation" element={<Donation />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          
          {/* Authentication Route */}
          <Route path="/auth" element={<AuthPage />} />

          {/* Protected Admin Routes */}
          <Route 
            path="/admin/*" 
            element={
              <ProtectedRoute requireAdmin={true}>
                <AdminApp />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </main>

      {/* Hide standard Footer on Admin routes */}
      {!admin && <Footer />}
      {!admin && <VisitorConsent />}

      <a href="https://wa.me/917209329329" target="_blank" rel="noopener noreferrer" aria-label={t('ui.whatsappContact')} title={t('ui.whatsappContact')} className="fixed bottom-4 right-4 z-40 flex h-10 w-10 items-center justify-center rounded-full bg-[#111111] text-[#F4C430] shadow-lg ring-2 ring-[#F4C430] transition-transform hover:scale-110 md:bottom-7 md:right-7 md:h-12 md:w-12">
        <MessageCircle className="h-5 w-5 md:h-6 md:w-6" />
      </a>
      
      {/* Toast Notifications */}
      <Toaster position="top-right" richColors />
    </>
  );
}

// ==========================================
// Root Component
// ==========================================
function App() {
  return (
    <div className="App max-w-full overflow-x-clip">
      {/* Wrap everything in AuthProvider so auth state is available globally */}
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Shell />
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
}

export default App;
