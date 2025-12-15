import React, { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, getCurrentUser, signOutUser } from '../lib/supabase.js';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Get initial user
    const getUser = async () => {
      try {
        const { user, error } = await getCurrentUser();
        if (error) {
          if (error.message !== 'Auth session missing!' && error.name !== 'AuthSessionMissingError') {
            console.error('Error obteniendo usuario:', error);
          }
          setUser(null);
        } else if (user) {
          const verifiedUser = {
            ...user,
            isEmailVerified: user.confirmed_at ? true : false
          };
          setUser(verifiedUser);
        } else {
          setUser(null);
        }
      } catch (error) {
        if (error.message !== 'Auth session missing!' && error.name !== 'AuthSessionMissingError') {
          console.error('Error inesperado obteniendo usuario:', error);
        }
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    getUser();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        
        if (event === 'SIGNED_IN' && session?.user) {
          const verifiedUser = {
            ...session.user,
            isEmailVerified: session.user.confirmed_at ? true : false
          };
          setUser(verifiedUser);
          setLoading(false);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setLoading(false);
        } else if (event === 'TOKEN_REFRESHED' && session?.user) {
          const verifiedUser = {
            ...session.user,
            isEmailVerified: session.user.confirmed_at ? true : false
          };
          setUser(verifiedUser);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const logout = async () => {
    setIsLoggingOut(true);
    try {
      const { error } = await signOutUser();
      if (error) {
        console.error('Error cerrando sesión:', error);
        throw error;
      }
      setUser(null);
      // Redirigir a la landing page después del logout
      navigate('/');
    } catch (error) {
      console.error('Error inesperado cerrando sesión:', error);
      throw error;
    } finally {
      setIsLoggingOut(false);
    }
  };

  const value = {
    user,
    loading,
    logout,
    isLoggingOut,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;