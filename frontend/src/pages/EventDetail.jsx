import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { getPublic } from "../lib/contentApi";

export default function EventDetail() {
  const { t } = useTranslation();
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  useEffect(() => { getPublic("events").then((rows)=>setEvent(rows.find((r)=>r.slug===slug))); }, [slug]);
  if (!event) return <section className="container mx-auto px-4 py-12">{t('ui.loadingEvent')}</section>;
  return <section className="container mx-auto px-4 py-12"><h1 className="text-3xl font-bold">{event.title} ({event.year})</h1><p className="my-3">{event.description}</p><div className="grid md:grid-cols-3 gap-3">{(event.images||[]).map((img,idx)=><img key={idx} src={img} alt={`${event.title}-${idx}`} loading="lazy" className="aspect-[4/3] w-full rounded-xl bg-gray-100 object-contain sm:aspect-auto sm:h-48 sm:object-cover"/>)}</div><div className="mt-4 space-y-2">{(event.video_links||[]).map((v,idx)=><a key={idx} className="block text-blue-600" href={v} target="_blank" rel="noreferrer">{t('ui.video')} {idx+1}</a>)}</div></section>;
}
