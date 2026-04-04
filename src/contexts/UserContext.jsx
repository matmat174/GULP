import React, { createContext, useContext, useState, useEffect } from 'react';
import { getOrCreateUser, getCurrentUser, updateUserName, logoutUser } from '../services/authService';

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize user on mount
  useEffect(() => {
    const initUser = async () => {
      try {
        const storedUser = getCurrentUser();
        if (storedUser) {
          setUser(storedUser);
        } else {
          const newUser = await getOrCreateUser();
          setUser(newUser);
        }
      } catch (error) {
        console.error('Error initializing user:', error);
      } finally {
        setLoading(false);
      }
    };

    initUser();
  }, []);

  const updateName = (newName) => {
    updateUserName(newName);
    setUser({ ...user, name: newName });
  };

  const logout = async () => {
    try {
      await logoutUser();
      setUser(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <UserContext.Provider value={{ user, loading, updateName, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
