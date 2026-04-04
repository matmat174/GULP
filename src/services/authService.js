import { getAuth, signInAnonymously, signOut } from 'firebase/auth';
import { auth } from '../config/firebase';

// Simple user session management
const USER_STORAGE_KEY = 'gulp_user_id';
const USER_NAME_KEY = 'gulp_user_name';

// Get or create anonymous user
export const getOrCreateUser = async () => {
  try {
    // Check if user exists in localStorage
    const storedUserId = localStorage.getItem(USER_STORAGE_KEY);
    const storedUserName = localStorage.getItem(USER_NAME_KEY);

    if (storedUserId) {
      return {
        id: storedUserId,
        name: storedUserName || 'Anonymous'
      };
    }

    // Create anonymous user with Firebase
    const userCredential = await signInAnonymously(auth);
    const userId = userCredential.user.uid;

    // Generate a default name
    const userName = `User_${userId.slice(0, 6)}`;

    // Store locally
    localStorage.setItem(USER_STORAGE_KEY, userId);
    localStorage.setItem(USER_NAME_KEY, userName);

    return {
      id: userId,
      name: userName
    };
  } catch (error) {
    console.error('Error getting/creating user:', error);
    // Fallback to local user ID
    const fallbackId = `local_${Date.now()}`;
    const fallbackName = `User_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(USER_STORAGE_KEY, fallbackId);
    localStorage.setItem(USER_NAME_KEY, fallbackName);
    return {
      id: fallbackId,
      name: fallbackName
    };
  }
};

// Get current user from localStorage
export const getCurrentUser = () => {
  const id = localStorage.getItem(USER_STORAGE_KEY);
  const name = localStorage.getItem(USER_NAME_KEY);

  if (!id) {
    return null;
  }

  return {
    id,
    name: name || 'Anonymous'
  };
};

// Update user name
export const updateUserName = (newName) => {
  localStorage.setItem(USER_NAME_KEY, newName);
};

// Logout user
export const logoutUser = async () => {
  try {
    // Clear localStorage
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(USER_NAME_KEY);

    // Sign out from Firebase if available
    try {
      await signOut(auth);
    } catch (err) {
      console.log('Firebase signout not available');
    }
  } catch (error) {
    console.error('Error logging out:', error);
    throw error;
  }
};
