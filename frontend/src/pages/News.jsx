import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getPublic } from "../lib/contentApi";
import ContentState from "../components/ContentState";

export default function News() {
  const { t } = useTranslation();
  const [items, setItems] = useState([]);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPublic("news").then(setItems).catch(() => setError(true)).finally(() => setLoading(false));
  }, []);

  return <section className="container mx-auto px-4 py-12"><h1 className="text-3xl font-bold mb-4">{t('ui.news')}</h1>{loading ? <p>{t('ui.loading')}</p> : items.length && !error ? <div className="grid md:grid-cols-2 gap-4">{items.map((n) => <article key={n.id} className="border rounded-xl p-4 bg-white"><h2 className="font-bold text-xl">{n.title}</h2><p className="text-sm text-gray-500">{n.date || "-"}</p><p className="mt-2">{n.description}</p>{n.image_url && <img alt={n.title} src={n.image_url} loading="lazy" className="mt-3 aspect-[4/3] w-full rounded bg-gray-100 object-contain sm:aspect-auto sm:h-48 sm:object-cover" />}</article>)}</div> : <ContentState message={t('ui.noNews')} error={error} />}</section>;
}
