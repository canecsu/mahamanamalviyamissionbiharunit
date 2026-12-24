import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getPublic } from "../lib/contentApi";
import ContentState from "../components/ContentState";

export default function VideoTour() {
  const { t } = useTranslation();
  const [videos, setVideos] = useState([]);
  const [error, setError] = useState(false);
  useEffect(()=>{getPublic("videos").then(setVideos).catch(() => setError(true));},[]);
  return <section className="container mx-auto px-4 py-12"><h1 className="text-3xl font-bold mb-6">{t('ui.videoTour')}</h1><div className="grid md:grid-cols-2 gap-4">{videos.map((v)=><article key={v.id} className="bg-white border rounded-xl p-4">{v.thumbnail_url && <a href={v.video_url} target="_blank" rel="noreferrer" aria-label={v.title}><img src={v.thumbnail_url} alt={v.title} loading="lazy" className="mb-4 aspect-video w-full rounded-lg bg-gray-100 object-contain sm:object-cover" /></a>}<h3 className="font-bold">{v.title}</h3><p className="text-sm text-gray-500">{v.event_year || ""}</p><a className="text-blue-600" href={v.video_url} target="_blank" rel="noreferrer">{t('ui.watchVideo')}</a></article>)}</div>{(error || videos.length===0)&&<ContentState message={t('ui.noVideos')} error={error} />}</section>;
}
