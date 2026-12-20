import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  ArrowUpRight, CalendarDays, Flag, HeartHandshake, Image,
  Newspaper, PenLine, Play, Plus, ShoppingBag,
} from "lucide-react";
import { fetchCollection } from "./api";

const modules = [
  { key: "news", label: "News", icon: Newspaper, tone: "maroon", path: "/admin/news" },
  { key: "activities", label: "Activities", icon: Flag, tone: "gold", path: "/admin/activities" },
  { key: "events", label: "Events", icon: CalendarDays, tone: "maroon", path: "/admin/events" },
  { key: "blogs", label: "Blogs", icon: PenLine, tone: "gold", path: "/admin/blogs" },
  { key: "videos", label: "Videos", icon: Play, tone: "gold", path: "/admin/videos" },
  { key: "store", label: "Store", icon: ShoppingBag, tone: "maroon", path: "/admin/store" },
  { key: "donations", label: "Donations", icon: HeartHandshake, tone: "gold", path: "/admin/donations" },
];

const quickActions = [
  { label: "addNews", path: "/admin/news", icon: Plus, tone: "maroon" },
  { label: "addActivity", path: "/admin/activities", icon: Flag, tone: "gold" },
  { label: "addEvent", path: "/admin/events", icon: CalendarDays, tone: "light" },
  { label: "uploadGallery", path: "/admin/gallery", icon: Image, tone: "light" },
];

export default function Dashboard() {
  const { t } = useTranslation();
  const [counts, setCounts] = useState({});
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all(modules.map(async ({ key }) => {
      try {
        const rows = await fetchCollection(key, true);
        return { key, value: Array.isArray(rows) ? rows.length : null, success: Array.isArray(rows) };
      } catch (_error) {
        return { key, value: null, success: false };
      }
    })).then((results) => {
      if (!active) return;
      setCounts(Object.fromEntries(results.map(({ key, value }) => [key, value])));
      setFailed(results.some(({ success }) => !success));
    });
    return () => { active = false; };
  }, []);

  return (
    <div className="mm-dashboard">
      <div className="mm-dashboard-intro">
        <span className="mm-dashboard-eyebrow">{t('leadership.subpost')}</span>
        <h1>{t('admin.welcome')} <span>{t('admin.dashboard')}</span></h1>
        <p>{t('admin.intro')}</p>
      </div>

      <section aria-label={t('admin.overview')}>
        <div className="mm-dashboard-section-heading">
          <h2>{t('admin.overview')}</h2>
          <span>{t('admin.glance')}</span>
        </div>
        <div className="mm-dashboard-stats">
          {modules.map(({ key, label, icon: Icon, tone, path }) => (
            <Link to={path} key={key} className={"mm-stat-card mm-stat-" + tone}
              aria-label={t(`admin.navigation.${key}`) + ": " + (counts[key] ?? "—")}>
              <div className="mm-stat-icon"><Icon size={26} strokeWidth={1.9} /></div>
              <div className="mm-stat-data">
                <span className="mm-stat-label">{t(`admin.navigation.${key}`)}</span>
                <strong>{counts[key] === undefined ? "—" : counts[key] === null ? "—" : counts[key]}</strong>
              </div>
              <ArrowUpRight className="mm-stat-arrow" size={16} />
            </Link>
          ))}
        </div>
        {failed && <p role="alert" className="mm-stat-error">{t('admin.countsError')}</p>}
      </section>

      <section className="mm-dashboard-actions" aria-label={t('admin.quickActions')}>
        <div className="mm-dashboard-section-heading">
          <h2>{t('admin.quickActions')}</h2>
          <span>{t('admin.start')}</span>
        </div>
        <div className="mm-dashboard-quick-grid">
          {quickActions.map(({ label, path, icon: Icon, tone }) => (
            <Link to={path} key={path} className={"mm-quick-action mm-quick-" + tone}>
              <span className="mm-quick-icon"><Icon size={23} strokeWidth={2} /></span>
              <span>{t(`admin.${label}`)}</span>
              <ArrowUpRight size={15} className="mm-quick-arrow" />
            </Link>
          ))}
        </div>
      </section>

      <div className="mm-dashboard-gate" aria-hidden="true">
        <img src="/admin-bhu-gate-watercolor.svg" alt="" loading="lazy" />
      </div>
      <p className="mm-dashboard-footer-note">{t('leadership.subpost')} <span>•</span> {t('admin.websiteAdministration')}</p>
    </div>
  );
}
