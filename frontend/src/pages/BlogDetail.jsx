import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Check, Clock3, Copy, UserRound } from "lucide-react";
import { getBlog } from "../lib/contentApi";

export default function BlogDetail() {
  const { t, i18n } = useTranslation();
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [imageBroken, setImageBroken] = useState(false);
  useEffect(() => {
    let active = true;
    setBlog(null); setLoading(true); setError(""); setImageBroken(false);
    getBlog(slug).then((post) => { if (active) setBlog(post); })
      .catch((e) => { if (active) setError(e.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);
  useEffect(() => {
    if (!blog?.title) return undefined;
    document.title = `${blog.title} | ${i18n.language === 'hi' ? 'महामना मालवीय मिशन बिहार इकाई' : 'Mahamana Malaviya Mission Bihar Unit'}`;
    return () => { document.title = i18n.language === 'hi' ? 'महामना मालवीय मिशन बिहार इकाई | आधिकारिक वेबसाइट' : 'Mahamana Malaviya Mission Bihar Unit | Official Website'; };
  }, [blog, i18n.language]);
  if (loading) return <section className="flex min-h-[50vh] items-center justify-center" role="status" aria-label={t("ui.loading")}><span className="h-12 w-12 animate-spin rounded-full border-4 border-[#F4C430] border-t-[#171717]" /></section>;
  if (error || !blog) return <section className="mx-auto flex min-h-[50vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center"><h1 className="mb-3 text-3xl font-bold">{error === "Blog not found" ? t("ui.blogNotFound") : t("ui.blogLoadError")}</h1><p className="mb-7 text-gray-600">{error === "Blog not found" ? t("ui.blogNotFoundHint") : t("ui.contentLoadError")}</p><Link to="/blog" className="rounded-lg bg-[#F4C430] px-6 py-3 font-semibold text-black hover:bg-[#e0ae15]">{t("ui.backToBlogs")}</Link></section>;
  const date = blog.date || blog.created_at;
  const parsedDate = date ? new Date(date) : null;
  const formattedDate = parsedDate && !Number.isNaN(parsedDate.getTime()) ? new Intl.DateTimeFormat(i18n.language === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric" }).format(parsedDate) : date;
  const minutes = Math.max(1, Math.ceil(String(blog.content || "").trim().split(/\s+/).filter(Boolean).length / 200));
  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${blog.title}\n${shareUrl}`)}`;
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(shareUrl); setCopied(true); window.setTimeout(() => setCopied(false), 2500); }
    catch { setCopied(false); }
  };
  return <section className="bg-[#fffdf8] px-4 py-10 md:py-14"><div className="mx-auto max-w-5xl">
    <Link to="/blog" className="mb-8 inline-flex items-center gap-2 rounded-lg border border-[#F4C430] px-4 py-2 font-semibold text-[#5b4200] transition hover:bg-[#fff1bc]"><ArrowLeft size={18} />{t("ui.backToBlogs")}</Link>
    {blog.image_url && !imageBroken && <div className="mb-9 aspect-[16/9] overflow-hidden rounded-2xl bg-gray-100 shadow-sm"><img src={blog.image_url} alt={blog.title} onError={() => setImageBroken(true)} className="h-full w-full object-contain md:object-cover" /></div>}
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-5 text-3xl font-bold leading-tight text-[#171717] md:text-5xl">{blog.title}</h1>
      <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-[#F4C430]/70 pb-6 text-sm text-gray-600">
        {blog.author && <span className="inline-flex items-center gap-2"><UserRound size={17} />{blog.author}</span>}
        {formattedDate && <span className="inline-flex items-center gap-2"><CalendarDays size={17} />{formattedDate}</span>}
        <span className="inline-flex items-center gap-2"><Clock3 size={17} />{t("ui.blogReadingTime", { count: minutes })}</span>
      </div>
      <article className="whitespace-pre-wrap break-words text-[1.05rem] leading-[1.9] text-[#252525] md:text-lg" lang={/[\u0900-\u097F]/.test(blog.content || "") ? "hi" : undefined}>{blog.content}</article>
      <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-[#F4C430]/70 pt-6">
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-[#171717] px-5 py-2.5 font-semibold text-white hover:bg-[#343434]">{t("ui.shareWhatsApp")}</a>
        <button type="button" onClick={copyLink} className="inline-flex items-center gap-2 rounded-lg border border-[#b58b20] px-5 py-2.5 font-semibold text-[#574000] hover:bg-[#fff1bc]">{copied ? <Check size={18} /> : <Copy size={18} />}{copied ? t("ui.linkCopied") : t("ui.copyLink")}</button>
      </div>
    </div>
  </div></section>;
}
