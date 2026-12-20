import React from 'react';
import { Inbox, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function ContentState({ message, error = false }) {
  const { t } = useTranslation();
  const Icon = error ? AlertCircle : Inbox;
  return <div className="mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center shadow-sm">
    <Icon className="mx-auto h-11 w-11 text-[#d3a91e]" aria-hidden="true" />
    <p className="mt-4 text-lg font-semibold text-[#111111]">{error ? t('ui.contentLoadError') : message}</p>
    {!error && <p className="mt-2 text-gray-600">{t('ui.emptySection')}</p>}
  </div>;
}

