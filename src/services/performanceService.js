import {
  collection,
  addDoc,
  getDocs,
  doc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  Timestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';

const PERFORMANCES_COLLECTION = 'performances';

// Performance thresholds (in seconds) for different formats
export const PERFORMANCE_THRESHOLDS = {
  'Galopin': { elite: 1.7, vert: 2.2, orange: 2.8 },
  'Demi': { elite: 2.8, vert: 3.4, orange: 4.1 },
  'Pinte': { elite: 4.5, vert: 5.3, orange: 6.4 },
  'Litre': { elite: 8, vert: 9.2, orange: 11.4 }
};

// Get performance color based on time and format
export const getPerformanceColor = (timeInSeconds, format) => {
  const thresholds = PERFORMANCE_THRESHOLDS[format];
  if (!thresholds) return 'zinc';
  
  if (timeInSeconds < thresholds.elite) return 'elite'; // #CEFF00
  if (timeInSeconds < thresholds.vert) return 'vert';   // green
  if (timeInSeconds < thresholds.orange) return 'orange'; // orange
  return 'rouge'; // red
};

// Record a new performance
export const recordPerformance = async (performanceData) => {
  try {
    // Validate geofencing: distance < 100m
    if (performanceData.distance > 100) {
      throw new Error('Trop loin du bar (> 100m). Performance non enregistrée.');
    }

    const docRef = await addDoc(collection(db, PERFORMANCES_COLLECTION), {
      userId: performanceData.userId,
      userName: performanceData.userName,
      groupId: performanceData.groupId,
      barId: performanceData.barId,
      barName: performanceData.barName,
      format: performanceData.format, // Galopin, Demi, Pinte, Litre
      timeInSeconds: performanceData.timeInSeconds,
      color: getPerformanceColor(performanceData.timeInSeconds, performanceData.format),
      distance: performanceData.distance, // meters from bar
      latitude: performanceData.latitude,
      longitude: performanceData.longitude,
      notes: performanceData.notes || '',
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });

    return { id: docRef.id, ...performanceData };
  } catch (error) {
    console.error('Error recording performance:', error);
    throw error;
  }
};

// Get performances for a group (leaderboard)
export const getGroupLeaderboard = async (groupId, limit_count = 20) => {
  try {
    const q = query(
      collection(db, PERFORMANCES_COLLECTION),
      where('groupId', '==', groupId),
      orderBy('timeInSeconds', 'asc'),
      limit(limit_count)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting group leaderboard:', error);
    throw error;
  }
};

// Get user performances
export const getUserPerformances = async (userId, limit_count = 50) => {
  try {
    const q = query(
      collection(db, PERFORMANCES_COLLECTION),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(limit_count)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting user performances:', error);
    throw error;
  }
};

// Get weekly leaderboard for a group
export const getGroupWeeklyLeaderboard = async (groupId) => {
  try {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const q = query(
      collection(db, PERFORMANCES_COLLECTION),
      where('groupId', '==', groupId),
      where('createdAt', '>=', Timestamp.fromDate(oneWeekAgo)),
      orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const performances = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));

    // Aggregate by user
    const leaderboard = {};
    performances.forEach((perf) => {
      if (!leaderboard[perf.userId]) {
        leaderboard[perf.userId] = {
          userId: perf.userId,
          userName: perf.userName,
          totalPerformances: 0,
          bestTime: Infinity,
          format: perf.format,
          performances: []
        };
      }
      leaderboard[perf.userId].totalPerformances += 1;
      leaderboard[perf.userId].bestTime = Math.min(
        leaderboard[perf.userId].bestTime,
        perf.timeInSeconds
      );
      leaderboard[perf.userId].performances.push(perf);
    });

    // Sort by best time
    return Object.values(leaderboard).sort(
      (a, b) => a.bestTime - b.bestTime
    );
  } catch (error) {
    console.error('Error getting weekly leaderboard:', error);
    throw error;
  }
};

// Subscribe to group leaderboard updates
export const subscribeToGroupLeaderboard = (groupId, callback) => {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const q = query(
    collection(db, PERFORMANCES_COLLECTION),
    where('groupId', '==', groupId),
    where('createdAt', '>=', Timestamp.fromDate(oneWeekAgo)),
    orderBy('createdAt', 'desc')
  );

  const unsubscribe = onSnapshot(
    q,
    (querySnapshot) => {
      const performances = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));

      // Aggregate by user
      const leaderboard = {};
      performances.forEach((perf) => {
        if (!leaderboard[perf.userId]) {
          leaderboard[perf.userId] = {
            userId: perf.userId,
            userName: perf.userName,
            totalPerformances: 0,
            bestTime: Infinity,
            format: perf.format,
            color: perf.color
          };
        }
        leaderboard[perf.userId].totalPerformances += 1;
        leaderboard[perf.userId].bestTime = Math.min(
          leaderboard[perf.userId].bestTime,
          perf.timeInSeconds
        );
      });

      const sorted = Object.values(leaderboard).sort(
        (a, b) => a.bestTime - b.bestTime
      );
      callback(sorted);
    },
    (error) => console.error('Error subscribing to leaderboard:', error)
  );

  return unsubscribe;
};

// Get best performance by format
export const getBestPerformanceByFormat = async (userId, format) => {
  try {
    const q = query(
      collection(db, PERFORMANCES_COLLECTION),
      where('userId', '==', userId),
      where('format', '==', format),
      orderBy('timeInSeconds', 'asc'),
      limit(1)
    );
    const querySnapshot = await getDocs(q);
    if (querySnapshot.docs.length > 0) {
      const doc = querySnapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    }
    return null;
  } catch (error) {
    console.error('Error getting best performance:', error);
    throw error;
  }
};
