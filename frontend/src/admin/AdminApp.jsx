import React, { useEffect, useState } from "react";
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  BookOpenText, CalendarDays, ChevronRight, FileText, Flag, HeartHandshake,
  Image, LayoutDashboard, LogOut, Menu, Newspaper, PenLine, ShieldCheck,
  ShoppingBag, UserRound, UsersRound, Video, X, ExternalLink, BarChart3,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useTranslation } from "react-i18next";
import Dashboard from "./Dashboard";
import PagesManager from "./PagesManager";
import VisitorAnalytics from "./VisitorAnalytics";
import "./admin.css";

const navigation = [
  { label: "dashboard", path: "/admin", icon: LayoutDashboard, end: true },
  { label: "analytics", path: "/admin/analytics", icon: BarChart3 },
  { label: "pages", path: "/admin/pages", icon: FileText },
  { label: "gallery", path: "/admin/gallery", icon: Image },
  { label: "members", path: "/admin/members", icon: UsersRound },
  { label: "news", path: "/admin/news", icon: Newspaper },
  { label: "activities", path: "/admin/activities", icon: Flag },
  { label: "events", path: "/admin/events", icon: CalendarDays },
  { label: "blogs", path: "/admin/blogs", icon: PenLine },
  { label: "videos", path: "/admin/videos", icon: Video },
  { label: "store", path: "/admin/store", icon: ShoppingBag },
  { label: "donations", path: "/admin/donations", icon: HeartHandshake },
];

function Protected({ children }) {
  const { t } = useTranslation();
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="mm-admin-loading" role="status">{t('admin.checking')}</div>;
  }
  return user?.role === "admin" ? children : <Navigate to="/auth" replace />;
}

function AdminLayout({ children }) {
  const { t, i18n } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const signOut = () => {
    logout();
    navigate("/auth", { replace: true });
  };

  const changeLanguage = (language) => {
    i18n.changeLanguage(language);
    localStorage.setItem('language', language);
  };

  return (
    <div className="mm-admin-root">
      <header className="mm-admin-header">
        <button className="mm-mobile-menu" type="button" aria-label={t('admin.menu')} aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}>
          <Menu size={23} />
        </button>

        <Link to="/admin" className="mm-admin-brand" aria-label={t('admin.dashboard')}>
          <img src="/malviyamissionbiharlogo.png" alt={t('header.title')} />
          <span className="mm-admin-brand-rule" />
          <span className="mm-admin-brand-copy">
            <strong lang="hi">महामना मालवीय मिशन</strong>
            <small>बिहार इकाई <span className="mm-admin-dot">•</span> {t('admin.panel')}</small>
          </span>
        </Link>

        <div className="mm-admin-header-right">
          <span className="mm-admin-security"><ShieldCheck size={16}/> {t('admin.secure')}</span>
          <div className="flex items-center gap-1 rounded-full border border-gray-300 px-1 py-0.5 text-xs font-bold" aria-label="Language">
            <button type="button" onClick={() => changeLanguage('hi')} aria-pressed={i18n.language === 'hi'} className={i18n.language === 'hi' ? 'rounded-full bg-[#F4C430] px-2 py-1 text-black' : 'px-2 py-1'}>हिंदी</button>
            <button type="button" onClick={() => changeLanguage('en')} aria-pressed={i18n.language === 'en'} className={i18n.language === 'en' ? 'rounded-full bg-[#F4C430] px-2 py-1 text-black' : 'px-2 py-1'}>ENG</button>
          </div>
          <Link className="mm-admin-site-link" to="/" title={t('admin.viewSite')}>
            {t('admin.viewSite')} <ExternalLink size={14} />
          </Link>
          <div className="mm-admin-profile" title={t('admin.administrator')}>
            <span className="mm-admin-profile-icon"><UserRound size={21}/></span>
            <span className="mm-admin-profile-text"><strong>{user?.name || t('ui.admin')}</strong><small>{t('admin.administrator')}</small></span>
          </div>
        </div>
      </header>

      <div className="mm-admin-body">
        {menuOpen && <button type="button" className="mm-admin-overlay" aria-label={t('ui.close')}
          onClick={() => setMenuOpen(false)} />}
        <aside className={"mm-admin-sidebar" + (menuOpen ? " is-open" : "")} aria-label={t('admin.menu')}>
          <div className="mm-admin-nav-head">
            <span>{t('admin.menu')}</span>
            <button type="button" onClick={() => setMenuOpen(false)} className="mm-admin-nav-close" aria-label={t('ui.close')}>
              <X size={20} />
            </button>
          </div>
          <nav className="mm-admin-navigation">
            {navigation.map(({label, path, icon: Icon, end}) => (
              <NavLink key={path} to={path} end={end}
                className={({isActive}) => "mm-admin-nav-link" + (isActive ? " is-active" : "")}>
                <Icon size={19} strokeWidth={1.85} />
                <span>{t(`admin.navigation.${label}`)}</span>
                <ChevronRight className="mm-admin-link-chevron" size={15}/>
              </NavLink>
            ))}
          </nav>
          <div className="mm-admin-sidebar-bottom">
            <div className="mm-admin-side-caption"><BookOpenText size={16}/> {t('admin.management')}</div>
            <button className="mm-admin-logout" type="button" onClick={signOut}>
              <LogOut size={18}/> {t('admin.logout')}
            </button>
          </div>
        </aside>
        <main id="admin-main-content" className="mm-admin-content">{children}</main>
      </div>
    </div>
  );
}

export default function AdminApp() {
  return (
    <Routes>
      <Route path="login" element={<Navigate to="/auth" replace />} />
      <Route path="*" element={
        <Protected>
          <AdminLayout>
            <Routes>
              <Route path="" element={<Dashboard />} />
              <Route path="analytics" element={<VisitorAnalytics />} />
              <Route path="pages" element={<PagesManager type="pages" />} />
              <Route path="gallery" element={<PagesManager type="gallery" />} />
              <Route path="members" element={<PagesManager type="members" />} />
              <Route path="news" element={<PagesManager type="news" />} />
              <Route path="activities" element={<PagesManager type="activities" />} />
              <Route path="events" element={<PagesManager type="events" />} />
              <Route path="blogs" element={<PagesManager type="blogs" />} />
              <Route path="videos" element={<PagesManager type="videos" />} />
              <Route path="store" element={<PagesManager type="store" />} />
              <Route path="donations" element={<PagesManager type="donations" />} />
            </Routes>
          </AdminLayout>
        </Protected>
      } />
    </Routes>
  );
}
