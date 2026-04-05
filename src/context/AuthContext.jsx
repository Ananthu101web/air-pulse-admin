import React, { createContext, useContext, useEffect, useState } from 'react';
import { subscribeToAuthChanges, checkIsAdmin, logoutAdmin } from '../services/firebaseService';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges(async (user) => {
      if (user) {
        // Double check admin status when auth state changes (e.g. on page reload)
        const isAdmin = await checkIsAdmin(user.uid);
        if (isAdmin) {
          setCurrentUser(user);
        } else {
          // If a non-admin session somehow persists, clear it
          await logoutAdmin();
          setCurrentUser(null);
        }
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
