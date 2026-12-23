import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getPublic } from "../lib/contentApi";
import ContentState from "../components/ContentState";

export default function Store() {
  const { t } = useTranslation();
  const [items, setItems] = useState([]);
  const [error, setError] = useState(false);
  useEffect(()=>{getPublic("store").then(setItems).catch(() => setError(true));},[]);
  return <section className="container mx-auto px-4 py-12"><h1 className="text-3xl font-bold mb-6">{t('ui.store')}</h1><div className="grid md:grid-cols-3 gap-4">{items.map((p)=><article key={p.id} className="bg-white border rounded-xl p-4">{p.image_url&&<img src={p.image_url} alt={p.product_name} loading="lazy" className="aspect-[4/3] w-full rounded bg-gray-100 object-contain sm:aspect-auto sm:h-40 sm:object-cover"/>}<h3 className="font-bold mt-2">{p.product_name}</h3><p>{p.description}</p><p className="font-semibold">₹{p.price}</p><p className="text-sm text-gray-500">{t('ui.stock')}: {p.stock}</p></article>)}</div>{(error || items.length===0)&&<ContentState message={t('ui.noProducts')} error={error} />}</section>;
}
