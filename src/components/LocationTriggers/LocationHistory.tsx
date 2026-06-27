import React from 'react';
import { useTranslation } from 'react-i18next';

export const LocationHistory: React.FC = () => {
  const { t } = useTranslation();
  
  return (
    <div className="text-center py-12 text-slate-500">
      <p>{t("History is being tracked.", "История отслеживается.")}</p>
    </div>
  );
};
