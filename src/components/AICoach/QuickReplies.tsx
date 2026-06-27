import React from 'react';
import { useTranslation } from 'react-i18next';

interface QuickRepliesProps {
  onReply: (text: string) => void;
}

export const QuickReplies: React.FC<QuickRepliesProps> = ({ onReply }) => {
  const { t } = useTranslation();
  
  const replies = [
    t("I can't stop thinking about them."),
    t("I'm feeling really anxious right now."),
    t("I want to check their profile just one more time."),
    t("I miss them so much.")
  ];

  return (
    <div className="flex flex-wrap gap-2 mt-4">
      {replies.map((reply, i) => (
        <button
          key={i}
          onClick={() => onReply(reply)}
          className="text-xs bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 px-3 py-1.5 rounded-full hover:bg-purple-200 dark:hover:bg-purple-800 transition-colors"
        >
          {reply}
        </button>
      ))}
    </div>
  );
};
