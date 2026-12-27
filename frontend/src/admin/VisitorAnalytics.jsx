import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchVisitorAnalytics } from './api';

const words = {
  hi: {
    title: 'आगंतुक आँकड़े', info: 'केवल अनुमति देने वाले ब्राउज़रों का रिकॉर्ड यहाँ दिखता है। यह कुल वेबसाइट ट्रैफ़िक नहीं है।',
    visitors: 'अनुमति देने वाले ब्राउज़र', marketing: 'प्रचार की अलग अनुमति', devices: 'उपकरण', providers: 'लॉगिन के तरीके',
    mobile: 'मोबाइल', tablet: 'टैबलेट', computer: 'कंप्यूटर / लैपटॉप', google: 'Google', apple: 'Apple', password: 'ईमेल और पासवर्ड',
    recent: 'हाल के व्यक्तिगत रिकॉर्ड', browser: 'ब्राउज़र पहचान', visits: 'विज़िट', lastSeen: 'अंतिम विज़िट', email: 'ईमेल',
    consent: 'प्रचार अनुमति', yes: 'हाँ', no: 'नहीं', none: 'अभी कोई रिकॉर्ड नहीं है।', loading: 'आँकड़े लोड हो रहे हैं…',
    retry: 'फिर प्रयास करें', error: 'आँकड़े लोड नहीं हो सके।'
  },
  en: {
    title: 'Visitor statistics', info: 'Only browsers that consented are recorded here. This is not total website traffic.',
    visitors: 'Consenting browsers', marketing: 'Separate promotion consent', devices: 'Devices', providers: 'Sign-in methods',
    mobile: 'Mobile', tablet: 'Tablet', computer: 'Computer / laptop', google: 'Google', apple: 'Apple', password: 'Email and password',
    recent: 'Recent individual records', browser: 'Browser ID', visits: 'Visits', lastSeen: 'Last visit', email: 'Email',
    consent: 'Promotion consent', yes: 'Yes', no: 'No', none: 'No records yet.', loading: 'Loading statistics…',
    retry: 'Try again', error: 'Statistics could not be loaded.'
  }
};

function Bars({ title, values, keys, labels }) {
  const largest = Math.max(1, ...keys.map(key => values?.[key] || 0));
  return (
    <section className="rounded-2xl border border-[#eadfce] bg-white p-5 shadow-sm">
      <h2 className="mb-5 text-lg font-bold text-[#6e1526]">{title}</h2>
      <div className="space-y-4">
        {keys.map(key => (
          <div key={key}>
            <div className="mb-1 flex justify-between gap-2 text-sm"><span>{labels[key]}</span><strong>{values?.[key] || 0}</strong></div>
            <div className="h-3 overflow-hidden rounded-full bg-[#f4eee5]" role="img" aria-label={`${labels[key]}: ${values?.[key] || 0}`}>
              <div className="h-full rounded-full bg-[#d09b25]" style={{ width: `${((values?.[key] || 0) / largest) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function VisitorAnalytics() {
  const { i18n } = useTranslation();
  const c = words[i18n.language?.startsWith('hi') ? 'hi' : 'en'];
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    setError(false);
    fetchVisitorAnalytics().then(setData).catch(() => setError(true)).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  const date = value => value ? new Intl.DateTimeFormat(i18n.language?.startsWith('hi') ? 'hi-IN' : 'en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '—';

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div><h1 className="text-2xl font-bold text-[#6e1526] sm:text-3xl">{c.title}</h1><p className="mt-2 text-sm leading-6 text-gray-600">{c.info}</p></div>
      {loading ? <p role="status">{c.loading}</p> : error ? <div role="alert"><p>{c.error}</p><button type="button" onClick={load} className="mt-3 rounded-lg bg-[#6e1526] px-4 py-2 text-white">{c.retry}</button></div> : <>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-[#6e1526] p-5 text-white"><p className="text-sm">{c.visitors}</p><strong className="mt-2 block text-4xl">{data.total_visitors}</strong></div>
          <div className="rounded-2xl bg-[#d09b25] p-5 text-black"><p className="text-sm">{c.marketing}</p><strong className="mt-2 block text-4xl">{data.marketing_opted_in}</strong></div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Bars title={c.devices} values={data.by_device} keys={['mobile', 'tablet', 'computer']} labels={c} />
          <Bars title={c.providers} values={data.by_provider} keys={['google', 'apple', 'password']} labels={c} />
        </div>
        <section className="rounded-2xl border border-[#eadfce] bg-white p-4 shadow-sm sm:p-5">
          <h2 className="mb-4 text-lg font-bold text-[#6e1526]">{c.recent}</h2>
          {!data.recent?.length ? <p className="text-sm text-gray-600">{c.none}</p> : <div className="overflow-x-auto">
            <table className="min-w-[720px] w-full text-left text-sm">
              <thead className="border-b bg-[#fcf6e9] text-[#6e1526]"><tr><th className="p-3">{c.browser}</th><th className="p-3">{c.devices}</th><th className="p-3">{c.visits}</th><th className="p-3">{c.providers}</th><th className="p-3">{c.consent}</th><th className="p-3">{c.email}</th><th className="p-3">{c.lastSeen}</th></tr></thead>
              <tbody>{data.recent.map(row => <tr key={row.visitor_id} className="border-b last:border-0"><td className="p-3 font-mono text-xs" title={row.visitor_id}>{row.visitor_id.slice(0, 8)}…</td><td className="p-3">{c[row.device_type] || '—'}</td><td className="p-3">{row.visit_count}</td><td className="p-3">{c[row.login_provider] || '—'}</td><td className="p-3">{row.marketing_consent ? c.yes : c.no}</td><td className="p-3 break-all">{row.email || '—'}</td><td className="p-3 whitespace-nowrap">{date(row.last_seen_at)}</td></tr>)}</tbody>
            </table>
          </div>}
        </section>
      </>}
    </div>
  );
}
