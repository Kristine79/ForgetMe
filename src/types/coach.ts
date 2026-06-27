export interface CoachMessage {
  id: string;
  sender: "user" | "coach";
  text: string;
  timestamp: number;
}

export interface CoachContext {
  totalUrgesThisWeek: number;
  successfulIntercepts: number;
  currentStreak: number;
  lastJournalEntry: string;
}
