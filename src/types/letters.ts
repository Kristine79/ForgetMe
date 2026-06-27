export type LetterMood = 
  | 'hopeful'      
  | 'grateful'     
  | 'determined'   
  | 'honest'       
  | 'forgiving';   

export type LetterDeliveryTime = 7 | 30 | 60 | 90; // дней

export interface FutureLetter {
  id: string;
  title: string;                    
  content: string;                  
  mood: LetterMood;                 
  deliveryInDays: LetterDeliveryTime;
  writtenAt: number;                
  deliveryDate: number;             
  isRead: boolean;                  
  readAt?: number;                  
  reaction?: string;                
  reflection?: string;              
  reminderCount: number;            
  template?: string;                
}

export interface LetterTemplate {
  id: string;
  title: string;
  prompts: string[];                
  example: string;                  
  icon: string;                     
  mood: LetterMood;
}

export const LETTER_TEMPLATES: LetterTemplate[] = [
  {
    id: 'healing',
    title: 'Письмо исцеления',
    prompts: [
      'Что болит прямо сейчас?',
      'Что бы ты хотел(а) услышать от близкого друга?',
      'Какое качество в себе ты ценишь, несмотря ни на что?',
    ],
    example: 'Дорогой/дорогая я... Я знаю, сейчас больно. Но я хочу напомнить тебе...',
    icon: '💙',
    mood: 'hopeful',
  },
  {
    id: 'gratitude',
    title: 'Письмо благодарности себе',
    prompts: [
      'За что ты можешь поблагодарить себя сегодня?',
      'Какое маленькое действие ты сделал(а) ради себя?',
      'Что хорошего осталось в твоей жизни?',
    ],
    example: 'Спасибо тебе за то, что... Я горжусь тем, что...',
    icon: '🙏',
    mood: 'grateful',
  },
  {
    id: 'future',
    title: 'Письмо от будущего себя',
    prompts: [
      'Представь, что прошёл год. Как ты себя чувствуешь?',
      'Что изменилось в твоей жизни?',
      'Какой совет ты дашь себе сегодняшнему?',
    ],
    example: 'Привет из будущего! У меня для тебя хорошие новости...',
    icon: '✨',
    mood: 'determined',
  },
  {
    id: 'forgiveness',
    title: 'Письмо прощения',
    prompts: [
      'За что ты можешь простить себя?',
      'Что ты сделал(а) не так по отношению к себе?',
      'Как ты можешь отпустить эту вину?',
    ],
    example: 'Я прощаю себя за... Я больше не буду себя винить за...',
    icon: '🕊️',
    mood: 'forgiving',
  },
  {
    id: 'honest',
    title: 'Честное письмо',
    prompts: [
      'Что ты на самом деле чувствуешь?',
      'О чём ты боишься признаться даже себе?',
      'Что самое трудное в этом процессе?',
    ],
    example: 'Если честно... Мне страшно, что...',
    icon: '💭',
    mood: 'honest',
  },
];

export interface LetterReminder {
  letterId: string;
  title: string;
  deliveryDate: number;
  daysLeft: number;
}
