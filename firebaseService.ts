import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { 
  HealthRecord, 
  DailyCheckIn, 
  Medication, 
  Hydration, 
  HealthGoal, 
  PatientData, 
  AppSettings 
} from '../types';

export const firebaseService = {
  // User Profile & Settings
  async saveUserProfile(userId: string, data: PatientData & AppSettings) {
    const path = `users/${userId}`;
    try {
      let dataToSave = { ...data };
      if (dataToSave.profilePicture && dataToSave.profilePicture.length > 800000) {
        console.warn("Profile picture is too large for Firestore, it will not be saved.");
        dataToSave.profilePicture = undefined;
      }
      await setDoc(doc(db, path), dataToSave);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async getUserProfile(userId: string) {
    const path = `users/${userId}`;
    try {
      const snap = await getDoc(doc(db, path));
      return snap.exists() ? snap.data() as PatientData & AppSettings : null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  },

  // Health Records
  async addHealthRecord(userId: string, record: HealthRecord) {
    const path = `users/${userId}/records/${record.id}`;
    try {
      await setDoc(doc(db, path), record);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  listenRecords(userId: string, callback: (records: HealthRecord[]) => void) {
    const path = `users/${userId}/records`;
    return onSnapshot(collection(db, path), (snap) => {
      const records = snap.docs.map(d => d.data() as HealthRecord);
      callback(records);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  // Medications
  async upsertMedication(userId: string, medication: Medication) {
    const path = `users/${userId}/medications/${medication.id}`;
    try {
      await setDoc(doc(db, path), medication);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  listenMedications(userId: string, callback: (meds: Medication[]) => void) {
    const path = `users/${userId}/medications`;
    return onSnapshot(collection(db, path), (snap) => {
      const meds = snap.docs.map(d => d.data() as Medication);
      callback(meds);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  async deleteMedication(userId: string, medicationId: string) {
    const path = `users/${userId}/medications/${medicationId}`;
    try {
      await deleteDoc(doc(db, path));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  // Hydration
  async saveHydration(userId: string, hydration: Hydration) {
    const path = `users/${userId}/hydration/${hydration.date}`;
    try {
      await setDoc(doc(db, path), hydration);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  listenHydration(userId: string, date: string, callback: (h: Hydration | null) => void) {
    const path = `users/${userId}/hydration/${date}`;
    return onSnapshot(doc(db, path), (snap) => {
      callback(snap.exists() ? snap.data() as Hydration : null);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  },

  // Check-ins
  async saveCheckIn(userId: string, checkIn: DailyCheckIn) {
    const path = `users/${userId}/checkins/${checkIn.date}`;
    try {
      await setDoc(doc(db, path), checkIn);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  listenCheckIn(userId: string, date: string, callback: (c: DailyCheckIn | null) => void) {
    const path = `users/${userId}/checkins/${date}`;
    return onSnapshot(doc(db, path), (snap) => {
      callback(snap.exists() ? snap.data() as DailyCheckIn : null);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  },

  // Goals
  async upsertGoal(userId: string, goal: HealthGoal) {
    const path = `users/${userId}/goals/${goal.id}`;
    try {
      await setDoc(doc(db, path), goal);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  listenGoals(userId: string, callback: (goals: HealthGoal[]) => void) {
    const path = `users/${userId}/goals`;
    return onSnapshot(collection(db, path), (snap) => {
      const goals = snap.docs.map(d => d.data() as HealthGoal);
      callback(goals);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  }
};
