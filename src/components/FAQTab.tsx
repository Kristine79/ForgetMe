import React from "react";
import { useTranslation } from "react-i18next";
import { HelpCircle, ChevronRight } from "lucide-react";
import { motion } from "motion/react";

export const FAQTab: React.FC = () => {
  const { t } = useTranslation();

  const faqs = [
    {
      q: t("faq.q1", "Как работает режим защиты?"),
      a: t("faq.a1", "Режим защиты (Protection Mode) позволяет вам временно заблокировать доступ к триггерным ссылкам и профилям бывшего партнера. В это время клики по сохраненным ссылкам будут неактивны, что дает вам время успокоиться и не совершить импульсивных действий."),
    },
    {
      q: t("faq.q2", "Мои данные в безопасности?"),
      a: t("faq.a2", "Да, ваши данные защищены. Мы используем локальное хранилище IndexedDB для быстрой работы и безопасную облачную базу данных Firebase для синхронизации вашего прогресса и достижений. Личные записи дневника по-прежнему остаются максимально приватными."),
    },
    {
      q: t("faq.q3", "Что такое Зеркала реальности?"),
      a: t("faq.a3", "Это инструмент для борьбы с 'эйфорическими воспоминаниями'. Когда ваш мозг подсовывает вам только хорошие моменты, вы можете открыть карточку и увидеть объективную реальность, которую вы записали ранее."),
    },
    {
      q: t("faq.q4", "Как использовать AI Друга?"),
      a: t("faq.a4", "Наш AI Друг обучен техникам когнитивно-поведенческой терапии. Вы можете написать ему в любой момент, когда чувствуете тревогу или желание нарушить режим No Contact. Он поможет вам разобрать ваши чувства и предложит здоровые альтернативы."),
    },
    {
      q: t("faq.q5", "Зачем нужен ПИН-код?"),
      a: t("faq.a5", "ПИН-код обеспечивает дополнительный уровень приватности на вашем устройстве. Если кто-то возьмет ваш телефон, он не сможет прочитать ваш дневник или увидеть ваши триггеры без кода."),
    },
    {
      q: t("faq.q6", "Как восстановить данные после очистки?"),
      a: t("faq.a6", "Благодаря новой системе синхронизации с Firebase, ваши основные достижения, стрик и статистика восстанавливаются автоматически при входе в приложение. Для полной уверенности мы все же рекомендуем периодически делать экспорт JSON в настройках."),
    },
    {
      q: t("faq.q7", "Что такое достижения и прогресс?"),
      a: t("faq.a7", "Это система геймификации, которая поощряет ваши усилия по восстановлению. Вы получаете Семена (очки роста) и уникальные достижения за ведение дневника, предотвращение срывов и поддержание стрика (дней без срывов)."),
    },
    {
      q: t("faq.q8", "Как работает таблица лидеров?"),
      a: t("faq.a8", "Таблица лидеров позволяет вам видеть прогресс других участников сообщества анонимно. Ваш счет складывается из записей в дневнике (10 семян), предотвращенных срывов (20 семян) и текущего стрика. Это помогает чувствовать, что вы не одни на этом пути."),
    },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      <div className="text-center space-y-2">
        <div className="w-16 h-16 bg-brand/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <HelpCircle strokeWidth={1.5} className="w-8 h-8 text-brand" />
        </div>
        <h2 className="text-3xl md:text-4xl font-display text-text-main leading-[1.35]">
          {t("FAQ", "Часто задаваемые вопросы")}
        </h2>
        <p className="text-text-main/50 text-base leading-relaxed">
          {t("faq.subtitle", "Всё, что вам нужно знать об использовании ForgetMe")}
        </p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, idx) => (
          <motion.details
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="group bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border-none overflow-hidden"
          >
            <summary className="flex items-center justify-between p-5 cursor-pointer list-none">
              <span className="font-bold tracking-tight text-text-main pr-4">
                {faq.q}
              </span>
              <ChevronRight strokeWidth={1.5} className="w-5 h-5 text-text-main/30 transition-transform group-open:rotate-90" />
            </summary>
            <div className="px-5 pb-5 pt-0">
              <p className="text-text-main/50 text-base leading-relaxed border-t border-white/5 pt-4">
                {faq.a}
              </p>
            </div>
          </motion.details>
        ))}
      </div>

      <div className="bg-brand/5 border border-brand/10 rounded-3xl p-6 mt-8 text-center">
        <p className="text-sm text-text-main/30 uppercase tracking-[0.1em] font-bold mb-2">
          {t("Still have questions?", "Остались вопросы?")}
        </p>
        <p className="text-base text-text-main/40 mb-4">
          {t("faq.contact", "Напишите нашему AI Другу, он поможет разобраться с любым инструментом.")}
        </p>
      </div>
    </div>
  );
};
