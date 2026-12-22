import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Copy, Check, MessageCircle } from 'lucide-react';

const UPI_ID = '7209329329m@pnb';

export default function Donation() {
  const { t } = useTranslation();
  const [copyStatus, setCopyStatus] = useState('');

  const copyUpi = async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setCopyStatus('copied');
    } catch (_error) {
      setCopyStatus('copyFailed');
    }
    window.setTimeout(() => setCopyStatus(''), 2500);
  };

  const bankDetails = [
    ['accountName', 'Mahamana Malaviya Mission ,Patna Unit'],
    ['accountNumber', '09342151004379'],
    ['ifsc', 'PUNB0291000'],
    ['accountType', 'Saving'],
    ['bankName', 'Punjab National Bank, Boring Road Chauraha.']
  ];

  return (
    <section className="min-h-screen bg-gray-50 px-4 py-10 md:py-24">
      <div className="mx-auto max-w-5xl rounded-3xl bg-white p-6 shadow-xl md:p-12">
        <h1 className="text-3xl font-extrabold text-[#111111] md:text-5xl">{t('donation.heading')}</h1>
        <p className="mt-5 text-lg leading-relaxed text-gray-600">{t('donation.intro')}</p>

        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 p-6">
            <h2 className="text-2xl font-bold text-[#111111]">{t('donation.description')}</h2>
            <p className="mt-6 text-sm font-semibold uppercase text-gray-500">{t('donation.upi')}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3 rounded-xl bg-gray-100 px-4 py-3">
              <span className="break-all font-mono text-lg font-bold text-[#111111]">{UPI_ID}</span>
              <button type="button" onClick={copyUpi} className="inline-flex items-center gap-2 rounded-lg bg-[#F4C430] px-3 py-2 font-bold text-[#111111] hover:bg-[#e4b81c]" aria-label={t('donation.copy')}>
                {copyStatus === 'copied' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {t(`donation.${copyStatus || 'copy'}`)}
              </button>
            </div>
            <p className="mt-4 text-sm text-gray-500">{t('home.upiApps')}</p>
          </div>
          <div className="mx-auto w-full rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm">
            <img src="/qr.jpeg" alt={t('donation.qrAlt')} loading="lazy" decoding="async" className="mx-auto h-64 w-64 max-w-full object-contain" />
            <p className="mt-4 font-bold text-[#111111]">{t('donation.scanToDonate')}</p>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-[#F4C430]/50 bg-[#F4C430]/5 p-6 md:p-8">
          <h2 className="text-2xl font-bold text-[#111111]">{t('donation.bankTransfer')}</h2>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            {bankDetails.map(([field, value]) => <div key={field} className="min-w-0 rounded-xl bg-white p-4">
              <dt className="text-sm font-semibold text-gray-500">{t(`donation.${field}`)}</dt>
              <dd className="mt-1 break-words font-semibold text-[#111111]">{value}</dd>
            </div>)}
          </dl>
          <p className="mt-5 text-sm text-gray-600">{t('donation.receiptNote')}</p>
          <a href="https://wa.me/917209329329?text=Hello%2C%20I%20would%20like%20a%20receipt%20for%20my%20donation.%20I%20will%20share%20the%20payment%20screenshot." target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#111111] px-5 py-3 font-bold text-white hover:bg-[#333333]">
            <MessageCircle className="h-5 w-5" />{t('donation.shareScreenshot')}
          </a>
        </div>
      </div>
    </section>
  );
}