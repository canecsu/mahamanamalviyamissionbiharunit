import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getPublic } from "../lib/contentApi";
import ContentState from "../components/ContentState";

const Activities = () => {
  const { t } = useTranslation();
  const [activities, setActivities] = useState([]);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPublic("activities").then(setActivities).catch(() => setError(true)).finally(() => setLoading(false));
  }, []);

  return (
    <section className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-6">{t('ui.activities')}</h1>
      {loading ? <p>{t('ui.loadingActivities')}</p> : (
        activities.length && !error ? <div className="grid md:grid-cols-2 gap-5">
          {activities.map((a) => (
            <article key={a.id} className="bg-white rounded-xl border p-4">
              <h2 className="text-xl font-semibold">{a.title}</h2>
              <p className="text-sm text-gray-500">{a.date || ""} {a.category ? `• ${a.category}` : ""}</p>
              <p className="mt-2">{a.description}</p>
              {a.image_url && <img src={a.image_url} alt={a.title} loading="lazy" className="mt-3 aspect-[4/3] w-full rounded bg-gray-100 object-contain sm:aspect-auto sm:h-48 sm:object-cover" />}
              {!!a.gallery?.length && <div className="grid grid-cols-3 gap-2 mt-2">{a.gallery.map((img, idx) => <img key={idx} src={img} alt={`${a.title}-${idx}`} loading="lazy" className="aspect-square w-full rounded bg-gray-100 object-contain sm:h-20 sm:object-cover" />)}</div>}
            </article>
          ))}
        </div> : <ContentState message={t('ui.noActivities')} error={error} />
      )}
    </section>
  );
};

export default Activities;
