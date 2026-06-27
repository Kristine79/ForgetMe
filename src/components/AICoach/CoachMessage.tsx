import React from 'react';
import { Brain, User } from 'lucide-react';
import type { CoachMessage } from '../../types/coach';

interface CoachMessageProps {
  message: CoachMessage;
}

export const CoachMessageComponent: React.FC<CoachMessageProps> = ({ message }) => {
  const isCoach = message.sender === 'coach';

  return (
    <div className={`flex w-full mb-4 ${isCoach ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex max-w-[85%] gap-2 ${isCoach ? 'flex-row' : 'flex-row-reverse'}`}>
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1 ${isCoach ? 'bg-gradient-to-br from-purple-400 to-pink-500' : 'bg-slate-700'}`}>
          {isCoach ? <Brain className="w-4 h-4 text-white" /> : <User className="w-4 h-4 text-slate-300" />}
        </div>
        <div className={`px-4 py-2.5 rounded-2xl ${isCoach ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-sm border border-slate-100 dark:border-slate-700 rounded-tl-sm' : 'bg-purple-600 text-white rounded-tr-sm'}`}>
          <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.text}</p>
          <p className={`text-[10px] mt-1 text-right ${isCoach ? 'text-slate-400' : 'text-purple-200'}`}>
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      </div>
    </div>
  );
};
