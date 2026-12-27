import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { allowVisitorTracking, declineVisitorTracking, getMarketingChoice, getVisitorChoice, hasPendingWithdrawal, recordConsentedVisit } from '../visitorAnalytics';

const wording = {
  hi: {
    title: 'आपकी गोपनीयता',
    description: 'आपकी अनुमति से हम इस ब्राउज़र को एक अलग पहचान संख्या देंगे और मोबाइल, टैबलेट या कंप्यूटर से हुई विज़िट के आँकड़े रखेंगे। लॉगिन करना वैकल्पिक है।',
    marketing: 'मैं अपने खाते की जानकारी भविष्य में मिशन से जुड़े उत्पादों के प्रचार हेतु उपयोग करने की अलग अनुमति देता/देती हूँ।',
    allow: 'आँकड़ों की अनुमति दें', decline: 'बिना आँकड़ों के जारी रखें', privacy: 'पूरी गोपनीयता सूचना',
    saving: 'सहेजा जा रहा है…', error: 'चयन सहेजा नहीं जा सका। कृपया फिर प्रयास करें।',
    settings: 'गोपनीयता सेटिंग', close: 'बंद करें'
  },
  en: {
    title: 'Your privacy',
    description: 'With your permission, we assign this browser a random ID and record visits by mobile, tablet or computer. Signing in is optional.',
    marketing: 'I separately agree to the use of my account details for future promotions of mission related products.',
    allow: 'Allow visit statistics', decline: 'Continue without statistics', privacy: 'Full privacy notice',
    saving: 'Saving…', error: 'Your choice could not be saved. Please try again.',
    settings: 'Privacy settings', close: 'Close'
  }
};

export default function VisitorConsent() {
  const { i18n } = useTranslation();
  const c = wording[i18n.language?.startsWith('hi') ? 'hi' : 'en'];
  const [open, setOpen] = useState(() => !getVisitorChoice() || hasPendingWithdrawal());
  const [marketing, setMarketing] = useState(getMarketingChoice);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (getVisitorChoice() === 'yes') recordConsentedVisit().catch(() => {});
    if (hasPendingWithdrawal()) declineVisitorTracking().then(() => setOpen(false)).catch(() => { setOpen(true); setError(c.error); });
    const showSettings = () => {
      setMarketing(getMarketingChoice());
      setError('');
      setOpen(true);
    };
    window.addEventListener('mmm:privacy-settings', showSettings);
    return () => window.removeEventListener('mmm:privacy-settings', showSettings);
  }, [c.error]);

  async function save(allowed) {
    setBusy(true);
    setError('');
    try {
      if (allowed) await allowVisitorTracking(marketing);
      else await declineVisitorTracking();
      setOpen(false);
    } catch (_error) {
      setError(c.error);
    } finally {
      setBusy(false);
    }
  }

  if (!open) return null;
  return (
    <aside role="region" aria-label={c.settings} className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-2xl rounded-2xl border-2 border-[#F4C430] bg-[#111111] p-5 text-white shadow-2xl sm:bottom-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-xl font-bold text-[#F4C430]">{c.title}</h2>
        {getVisitorChoice() && !hasPendingWithdrawal() && <button type="button" onClick={() => setOpen(false)} aria-label={c.close} className="text-sm text-gray-300 hover:text-white">×</button>}
      </div>
      <p className="mt-2 text-sm leading-6 text-gray-100">{c.description}</p>
      <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-lg border border-white/20 p-3 text-sm leading-6">
        <input type="checkbox" checked={marketing} onChange={event => setMarketing(event.target.checked)} disabled={busy} className="mt-1 h-4 w-4 shrink-0 accent-[#F4C430]" />
        <span>{c.marketing}</span>
      </label>
      <Link to="/privacy" onClick={() => setOpen(false)} className="mt-3 inline-block text-sm font-semibold text-[#F4C430] underline">{c.privacy}</Link>
      {error && <p role="alert" className="mt-2 text-sm text-red-200">{error}</p>}
      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <button type="button" disabled={busy} onClick={() => save(true)} className="rounded-lg bg-[#F4C430] px-5 py-3 text-sm font-bold text-black disabled:opacity-60">{busy ? c.saving : c.allow}</button>
        <button type="button" disabled={busy} onClick={() => save(false)} className="rounded-lg border border-white/50 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">{c.decline}</button>
      </div>
    </aside>
  );
}
