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
  arrayUnion,
  arrayRemove,
  Timestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';

const GROUPS_COLLECTION = 'groups';

// Create a new group
export const createGroup = async (groupData, userId) => {
  try {
    const docRef = await addDoc(collection(db, GROUPS_COLLECTION), {
      name: groupData.name,
      joinCode: generateInviteCode(),
      creatorId: userId,
      members: [
        {
          id: userId,
          name: 'You',
          isCreator: true,
          joinedAt: Timestamp.now()
        }
      ],
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      isActive: true
    });
    return { id: docRef.id, ...groupData };
  } catch (error) {
    console.error('Error creating group:', error);
    throw error;
  }
};

// Get all groups for a user
export const getUserGroups = async (userId) => {
  try {
    const q = query(
      collection(db, GROUPS_COLLECTION),
      where('members', 'array-contains', userId)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting user groups:', error);
    throw error;
  }
};

// Get group by join code
export const getGroupByJoinCode = async (joinCode) => {
  try {
    const q = query(
      collection(db, GROUPS_COLLECTION),
      where('joinCode', '==', joinCode)
    );
    const querySnapshot = await getDocs(q);
    if (querySnapshot.docs.length > 0) {
      const doc = querySnapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    }
    return null;
  } catch (error) {
    console.error('Error getting group by code:', error);
    throw error;
  }
};

// Get single group
export const getGroupById = async (groupId) => {
  try {
    const docSnap = await getDoc(doc(db, GROUPS_COLLECTION, groupId));
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    console.error('Error getting group:', error);
    throw error;
  }
};

// Add member to group
export const addMemberToGroup = async (groupId, member) => {
  try {
    const groupRef = doc(db, GROUPS_COLLECTION, groupId);
    await updateDoc(groupRef, {
      members: arrayUnion({
        id: member.id,
        name: member.name,
        isCreator: false,
        joinedAt: Timestamp.now()
      }),
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error('Error adding member:', error);
    throw error;
  }
};

// Remove member from group
export const removeMemberFromGroup = async (groupId, memberId) => {
  try {
    const groupRef = doc(db, GROUPS_COLLECTION, groupId);
    const groupSnap = await getDoc(groupRef);
    const members = groupSnap.data().members.filter((m) => m.id !== memberId);
    
    await updateDoc(groupRef, {
      members,
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error('Error removing member:', error);
    throw error;
  }
};

// Update group
export const updateGroup = async (groupId, updates) => {
  try {
    const groupRef = doc(db, GROUPS_COLLECTION, groupId);
    await updateDoc(groupRef, {
      ...updates,
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error('Error updating group:', error);
    throw error;
  }
};

// Delete group
export const deleteGroup = async (groupId) => {
  try {
    await deleteDoc(doc(db, GROUPS_COLLECTION, groupId));
  } catch (error) {
    console.error('Error deleting group:', error);
    throw error;
  }
};

// Subscribe to group updates
export const subscribeToGroup = (groupId, callback) => {
  const unsubscribe = onSnapshot(
    doc(db, GROUPS_COLLECTION, groupId),
    (docSnap) => {
      if (docSnap.exists()) {
        callback({ id: docSnap.id, ...docSnap.data() });
      }
    },
    (error) => console.error('Error subscribing to group:', error)
  );
  
  return unsubscribe;
};

// Subscribe to user groups
export const subscribeToUserGroups = (userId, callback) => {
  const q = query(
    collection(db, GROUPS_COLLECTION),
    where('members', 'array-contains', userId)
  );
  
  const unsubscribe = onSnapshot(
    q,
    (querySnapshot) => {
      const groups = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(groups);
    },
    (error) => console.error('Error subscribing to groups:', error)
  );
  
  return unsubscribe;
};

// Helper: Generate 6-digit code
function generateInviteCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}
