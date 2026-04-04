import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  onSnapshot,
  Timestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';

const BARS_COLLECTION = 'bars';

// Create a new bar
export const createBar = async (barData) => {
  try {
    const docRef = await addDoc(collection(db, BARS_COLLECTION), {
      ...barData,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      rating: 0,
      reviews: 0
    });
    return { id: docRef.id, ...barData };
  } catch (error) {
    console.error('Error creating bar:', error);
    throw error;
  }
};

// Get all bars
export const getAllBars = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, BARS_COLLECTION));
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting bars:', error);
    throw error;
  }
};

// Get bars by city
export const getBarsByCity = async (city) => {
  try {
    const q = query(
      collection(db, BARS_COLLECTION),
      where('city', '==', city)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting bars by city:', error);
    throw error;
  }
};

// Get partner bars only
export const getPartnerBars = async () => {
  try {
    const q = query(
      collection(db, BARS_COLLECTION),
      where('isPartner', '==', true)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting partner bars:', error);
    throw error;
  }
};

// Get single bar
export const getBarById = async (barId) => {
  try {
    const docSnap = await getDoc(doc(db, BARS_COLLECTION, barId));
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      console.log('Bar not found');
      return null;
    }
  } catch (error) {
    console.error('Error getting bar:', error);
    throw error;
  }
};

// Update bar
export const updateBar = async (barId, updates) => {
  try {
    const barRef = doc(db, BARS_COLLECTION, barId);
    await updateDoc(barRef, {
      ...updates,
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error('Error updating bar:', error);
    throw error;
  }
};

// Delete bar
export const deleteBar = async (barId) => {
  try {
    await deleteDoc(doc(db, BARS_COLLECTION, barId));
  } catch (error) {
    console.error('Error deleting bar:', error);
    throw error;
  }
};

// Subscribe to real-time updates for all bars
export const subscribeToAllBars = (callback) => {
  const unsubscribe = onSnapshot(
    collection(db, BARS_COLLECTION),
    (querySnapshot) => {
      const bars = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(bars);
    },
    (error) => console.error('Error subscribing to bars:', error)
  );
  
  return unsubscribe;
};

// Subscribe to bars by city
export const subscribeToBarsInCity = (city, callback) => {
  const q = query(
    collection(db, BARS_COLLECTION),
    where('city', '==', city)
  );
  
  const unsubscribe = onSnapshot(
    q,
    (querySnapshot) => {
      const bars = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(bars);
    },
    (error) => console.error('Error subscribing to bars:', error)
  );
  
  return unsubscribe;
};
