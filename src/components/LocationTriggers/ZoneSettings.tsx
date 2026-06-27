import React, { useState } from 'react';
import type { TriggerZone } from '../../types/location';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';

interface ZoneSettingsProps {
  zone: TriggerZone;
  onSave: (updates: Partial<TriggerZone>) => void;
  onClose: () => void;
}

export const ZoneSettings: React.FC<ZoneSettingsProps> = ({ zone, onSave, onClose }) => {
  const { t } = useTranslation();
  const [name, setName] = useState(zone.name);
  const [safeAlternative, setSafeAlternative] = useState(zone.safeAlternative || '');

  const handleSave = () => {
    onSave({
      name,
      safeAlternative
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl w-full max-w-md border border-slate-200 dark:border-slate-800 shadow-xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
          <X className="w-5 h-5" />
        </button>
        
        <h3 className="text-xl font-bold mb-4 text-slate-800 dark:text-slate-200">{t("Zone Settings", "Настройки зоны")}</h3>
        
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-500 block mb-1">{t("Name", "Название")}</label>
            <input 
              value={name} 
              onChange={e => setName(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500 block mb-1">{t("Safe Alternative Action", "Альтернативное действие (безопасное)")}</label>
            <input 
              value={safeAlternative} 
              onChange={e => setSafeAlternative(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <button 
            onClick={handleSave}
            className="w-full py-3 bg-indigo-500 text-white rounded-xl font-medium mt-4"
          >
            {t("Save Changes", "Сохранить изменения")}
          </button>
        </div>
      </div>
    </div>
  );
};
