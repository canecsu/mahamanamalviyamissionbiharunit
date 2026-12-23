import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Camera, Images, AlertCircle, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { getPublic } from '../lib/contentApi';

export default function Gallery() {
  const { t } = useTranslation();
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    getPublic('gallery')
      .then((items) => setImages((Array.isArray(items) ? items : [])
        .filter((item) => item.url)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (selected === null) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelected(null);
      if (event.key === 'ArrowLeft') setSelected((index) => (index - 1 + images.length) % images.length);
      if (event.key === 'ArrowRight') setSelected((index) => (index + 1) % images.length);
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKeyDown); document.body.style.overflow = ''; };
  }, [selected, images.length]);

  return <div className="min-h-screen bg-gray-50 text-[#111111]">
    <section className="border-b border-gray-100 bg-white px-4 py-16 text-center">
      <div className="mx-auto max-w-3xl">
        <p className="mb-3 flex items-center justify-center gap-2 font-bold text-[#a67c00]"><Camera className="h-5 w-5" />{t('ui.galleryJourney')}</p>
        <h1 className="text-4xl font-extrabold md:text-6xl">{t('gallery.heading')}</h1>
        <div className="mx-auto mt-6 h-1.5 w-24 rounded-full bg-[#F4C430]" />
        <p className="mt-6 text-lg text-gray-600">{t('gallery.subheading')}</p>
      </div>
    </section>
    <section className="container mx-auto min-h-[400px] px-4 py-12 md:py-20">
      {loading ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3].map((key) => <div key={key} className="h-64 animate-pulse rounded-2xl bg-gray-200" />)}</div>
      : error ? <div className="mx-auto max-w-xl rounded-2xl border border-red-100 bg-white p-10 text-center shadow-sm"><AlertCircle className="mx-auto h-10 w-10 text-red-500" /><h2 className="mt-4 text-xl font-bold">{t('ui.galleryLoadError')}</h2><p className="mt-2 text-gray-600">{t('ui.galleryRetryMessage')}</p><button onClick={load} className="mt-5 rounded-full bg-[#F4C430] px-6 py-2 font-bold">{t('ui.retry')}</button></div>
      : images.length === 0 ? <div className="mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm"><Images className="mx-auto h-12 w-12 text-[#F4C430]" /><h2 className="mt-4 text-xl font-bold">{t('ui.noImages')}</h2><p className="mt-2 text-gray-600">{t('ui.galleryEmpty')}</p></div>
      : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{images.map((item, index) => <button key={item.id ?? item.url} onClick={() => setSelected(index)} className="overflow-hidden rounded-2xl border border-gray-200 bg-white text-left shadow-sm transition-shadow hover:shadow-xl">
          <img src={item.url} alt={item.alt || item.caption || t('gallery.heading')} loading="lazy" className="aspect-[4/3] w-full bg-gray-100 object-contain sm:aspect-auto sm:h-64" />
          {item.caption && <p className="border-t border-gray-100 p-4 font-semibold">{item.caption}</p>}
        </button>)}</div>}
    </section>
    {selected !== null && images[selected] && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#111111]/95 p-4" role="dialog" aria-modal="true" aria-label={t('gallery.heading')} onClick={() => setSelected(null)}>
      <button onClick={() => setSelected(null)} className="absolute right-4 top-4 rounded-full bg-white p-2 text-black" aria-label={t('ui.close')}><X /></button>
      <button onClick={(event) => { event.stopPropagation(); setSelected((selected - 1 + images.length) % images.length); }} className="absolute left-2 rounded-full bg-white/90 p-2 text-black md:left-8" aria-label={t('ui.previous')}><ChevronLeft /></button>
      <div className="max-w-[85vw] text-center" onClick={(event) => event.stopPropagation()}><img src={images[selected].url} alt={images[selected].alt || images[selected].caption || t('gallery.heading')} className="max-h-[80vh] max-w-full object-contain" />{images[selected].caption && <p className="mt-3 text-white">{images[selected].caption}</p>}</div>
      <button onClick={(event) => { event.stopPropagation(); setSelected((selected + 1) % images.length); }} className="absolute right-2 rounded-full bg-white/90 p-2 text-black md:right-8" aria-label={t('ui.next')}><ChevronRight /></button>
    </div>}
  </div>;
}
