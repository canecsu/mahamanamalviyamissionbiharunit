import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, UserRound } from "lucide-react";
import { getPublic } from "../lib/contentApi";
import ContentState from "../components/ContentState";

export default function Blog() {
  const { t, i18n } = useTranslation();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    getPublic("blogs").then((posts) => { if (active) setItems(posts); })
      .catch(() => { if (active) setError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const formatDate = (value) => {
    if (!value) return "";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(i18n.language === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric" }).format(date);
  };
  return <section className="mx-auto max-w-7xl px-4 py-12 md:py-16">
    <div className="mb-8 border-b border-[#F4C430]/60 pb-5"><h1 className="text-3xl font-bold text-[#171717] md:text-4xl">{t("ui.blog")}</h1></div>
    {loading ? <div className="flex min-h-56 items-center justify-center" role="status" aria-label={t("ui.loading")}><span className="h-10 w-10 animate-spin rounded-full border-4 border-[#F4C430] border-t-[#171717]" /></div> :
      error || items.length === 0 ? <ContentState message={t("ui.noBlogs")} error={error} /> :
      <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">{items.map((blog) => {
        const identifier = String(blog.slug || blog.id).trim();
        return <Link key={blog.id} to={`/blog/${encodeURIComponent(identifier)}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#F4C430] hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b27c00]">
          {blog.image_url && <div className="aspect-[16/10] overflow-hidden bg-gray-100"><img src={blog.image_url} alt={blog.title} loading="lazy" onError={(e) => { e.currentTarget.parentElement.style.display = "none"; }} className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105 sm:object-cover" /></div>}
          <div className="flex flex-1 flex-col p-6">
            {(blog.date || blog.author) && <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-gray-500">
              {blog.date && <span className="inline-flex items-center gap-1.5"><CalendarDays size={14} />{formatDate(blog.date)}</span>}
              {blog.author && <span className="inline-flex items-center gap-1.5"><UserRound size={14} />{blog.author}</span>}
            </div>}
            <h2 className="mb-3 text-xl font-bold leading-snug text-[#171717] transition-colors group-hover:text-[#9a6800]">{blog.title}</h2>
            <p className="mb-5 line-clamp-3 whitespace-pre-line leading-relaxed text-gray-600">{blog.content}</p>
            <span className="mt-auto inline-flex items-center gap-2 font-semibold text-[#8b5e00] group-hover:gap-3">{t("ui.readMore")} <ArrowRight size={18} /></span>
          </div>
        </Link>;
      })}</div>}
  </section>;
}
