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
  updateDoc,
  where
} from "firebase/firestore";
import { db, auth } from "../lib/firebase";
import { GamificationState, JournalEntry, UrgeEvent } from "../types";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  
  // Don't throw for read operations to prevent UI crashes
  if (operationType === OperationType.GET || operationType === OperationType.LIST) {
    return null;
  }
  
  throw new Error(JSON.stringify(errInfo));
}

export const firebaseService = {
  // User Profile & Gamification
  updateUserProfile: async (uid: string, state: GamificationState, displayName: string) => {
    const userRef = doc(db, "users", uid);
    const score = state.totalJournalEntries * 10 + state.currentStreak * 5 + state.totalUrgeIntercepts * 20;
    
    try {
      await setDoc(userRef, {
        ...state,
        displayName,
        score,
        updatedAt: Timestamp.now()
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
    }
  },

  getUserProfile: async (uid: string) => {
    const userRef = doc(db, "users", uid);
    try {
      const snap = await getDoc(userRef);
      return snap.exists() ? snap.data() : null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${uid}`);
    }
  },

  // Leaderboard
  getLeaderboard: async (limitCount = 10) => {
    const path = "users";
    const usersRef = collection(db, path);
    const q = query(usersRef, orderBy("score", "desc"), limit(limitCount));
    try {
      const snap = await getDocs(q);
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  },

  subscribeToLeaderboard: (callback: (data: any[]) => void, limitCount = 10) => {
    const path = "users";
    const usersRef = collection(db, path);
    const q = query(usersRef, orderBy("score", "desc"), limit(limitCount));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  // Journals
  addJournal: async (userId: string, entry: JournalEntry) => {
    const journalRef = doc(collection(db, "journals"));
    try {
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
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, "journals");
    }
  },

  getJournals: async (userId: string) => {
    const journalsRef = collection(db, "journals");
    try {
      const q = query(journalsRef, where("userId", "==", userId), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      return snap.docs.map(doc => doc.data());
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, "journals");
      return [];
    }
  },

  getUrges: async (userId: string) => {
    const urgesRef = collection(db, "urges");
    try {
      const q = query(urgesRef, where("userId", "==", userId), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      return snap.docs.map(doc => doc.data());
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, "urges");
      return [];
    }
  },

  addUrge: async (userId: string, urge: UrgeEvent) => {
    const urgeRef = doc(collection(db, "urges"));
    try {
      await setDoc(urgeRef, {
        ...urge,
        userId,
        createdAt: Timestamp.now()
      });
      
      // Update user stats
      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, {
        totalUrgeIntercepts: increment(1),
        score: increment(20),
        lastActionTimestamp: Date.now()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, "urges");
    }
  }
};
