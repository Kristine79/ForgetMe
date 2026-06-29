import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  orderBy, 
  limit, 
  onSnapshot,
  Timestamp,
  increment,
  updateDoc
} from "firebase/firestore";
import { db, auth } from "../lib/firebase";
import { GamificationState, JournalEntry, UrgeEvent } from "../types";

export const firebaseService = {
  // User Profile & Gamification
  updateUserProfile: async (uid: string, state: GamificationState, displayName: string) => {
    const userRef = doc(db, "users", uid);
    const score = state.totalJournalEntries * 10 + state.currentStreak * 5 + state.totalUrgeIntercepts * 20;
    
    await setDoc(userRef, {
      ...state,
      displayName,
      score,
      updatedAt: Timestamp.now()
    }, { merge: true });
  },

  getUserProfile: async (uid: string) => {
    const userRef = doc(db, "users", uid);
    const snap = await getDoc(userRef);
    return snap.exists() ? snap.data() : null;
  },

  // Leaderboard
  getLeaderboard: async (limitCount = 10) => {
    const usersRef = collection(db, "users");
    const q = query(usersRef, orderBy("score", "desc"), limit(limitCount));
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  subscribeToLeaderboard: (callback: (data: any[]) => void, limitCount = 10) => {
    const usersRef = collection(db, "users");
    const q = query(usersRef, orderBy("score", "desc"), limit(limitCount));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
  },

  // Journals
  addJournal: async (userId: string, entry: JournalEntry) => {
    const journalRef = doc(collection(db, "journals"));
    await setDoc(journalRef, {
      ...entry,
      userId,
      createdAt: Timestamp.now()
    });
    
    // Update user stats
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      totalJournalEntries: increment(1),
      score: increment(10),
      lastActionTimestamp: Date.now()
    });
  },

  getJournals: async (userId: string) => {
    const journalsRef = collection(db, "journals");
    const snap = await getDocs(journalsRef);
    return snap.docs
      .map(doc => doc.data())
      .filter((d: any) => d.userId === userId);
  },

  // Urges
  addUrge: async (userId: string, urge: UrgeEvent) => {
    const urgeRef = doc(collection(db, "urges"));
    await setDoc(urgeRef, {
      ...urge,
      userId,
      createdAt: Timestamp.now()
    });
    
    // Update user stats (score already updated via gamification sync in db.ts, but we could do it here too)
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      totalUrgeIntercepts: increment(1),
      score: increment(20),
      lastActionTimestamp: Date.now()
    });
  }
};
