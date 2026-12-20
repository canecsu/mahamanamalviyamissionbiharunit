import React from 'react';
import { useTranslation } from 'react-i18next';

export default function Donation() {
  const { t } = useTranslation();

  return (
    <section className="min-h-screen bg-gray-50 px-4 py-24">
      <div className="mx-auto max-w-4xl rounded-3xl bg-white p-8 shadow-xl md:p-12">
        <h1 className="text-4xl font-extrabold text-[#111111] md:text-5xl">
          {t('donation.heading')}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-gray-600">
          {t('donation.intro')}
        </p>
        <div className="mt-10 grid items-center gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-[#111111]">{t('donation.description')}</h2>
            <p className="mt-6 text-sm font-semibold uppercase text-gray-500">{t('donation.upi')}</p>
            <p className="mt-2 break-all rounded-xl bg-gray-100 px-5 py-4 font-mono text-xl font-bold text-[#111111]">
              7209329329m@pnb
            </p>
            <p className="mt-4 text-sm text-gray-500">{t('home.upiApps')}</p>
          </div>
          <div className="mx-auto rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm">
            <img src="/qr.jpeg" alt={t('donation.qrAlt')} className="mx-auto h-64 w-64 object-contain" />
            <p className="mt-4 font-bold text-[#111111]">{t('donation.scanToDonate')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
