/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, UserRole } from '../types/models';

export type AuthState =
  | 'splash'
  | 'onboarding'
  | 'welcome'
  | 'login'
  | 'register'
  | 'otp'
  | 'forgot'
  | 'reset'
  | 'authenticated';

interface AuthContextType {
  user: User | null;
  role: UserRole;
  authState: AuthState;
  setAuthState: (state: AuthState) => void;
  login: (phone: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, phone: string, password: string, role: UserRole) => Promise<boolean>;
  verifyOtp: (code: string) => Promise<boolean>;
  forgotPassword: (phone: string) => Promise<boolean>;
  resetPassword: (password: string) => Promise<boolean>;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  completeOnboarding: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USER: 'stor-auth-user',
  ROLE: 'stor-auth-role',
  STATE: 'stor-auth-state',
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole>('customer');
  const [authState, setAuthStateState] = useState<AuthState>('splash');

  // Load persisted session on startup
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const persistedUser = localStorage.getItem(STORAGE_KEYS.USER);
      const persistedRole = localStorage.getItem(STORAGE_KEYS.ROLE) as UserRole;
      const persistedState = localStorage.getItem(STORAGE_KEYS.STATE) as AuthState;

      if (persistedUser && persistedRole && persistedState === 'authenticated') {
        setUser(JSON.parse(persistedUser));
        setRole(persistedRole);
        setAuthStateState('authenticated');
      } else if (persistedState && persistedState !== 'splash') {
        setAuthStateState(persistedState);
      } else {
        // First-time users see splash, then onboarding
        setAuthStateState('splash');
      }
    }
  }, []);

  // Seed default database of users if not already present
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedUsers = localStorage.getItem('stor-registered-users');
      if (!storedUsers) {
        const seedUsers = [
          {
            id: 'usr_admin',
            phone: '+256740796527',
            email: 'dom2005144@gmail.com',
            name: 'Stor Administrator',
            password: 'admin123',
            role: 'admin',
            avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80',
            status: 'active',
            createdAt: new Date().toISOString()
          },
          {
            id: 'usr_admin_short',
            phone: '999',
            email: 'dom2005144@gmail.com',
            name: 'Stor Lead Administrator',
            password: 'admin123',
            role: 'admin',
            avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80',
            status: 'active',
            createdAt: new Date().toISOString()
          },
          {
            id: 'usr_seller_seed',
            phone: '+256711111111',
            email: 'boutique@chanel.com',
            name: 'Atelier Noir Boutique Owner',
            password: 'seller123',
            role: 'seller',
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
            status: 'active',
            boutiqueId: 'btq_1',
            createdAt: new Date().toISOString()
          },
          {
            id: 'usr_seller_short',
            phone: '111',
            email: 'boutique@chanel.com',
            name: 'Chanel Boutique Owner',
            password: 'seller123',
            role: 'seller',
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
            status: 'active',
            boutiqueId: 'btq_1',
            createdAt: new Date().toISOString()
          },
          {
            id: 'usr_customer_seed',
            phone: '+256722222222',
            email: 'alex@example.com',
            name: 'Alex Rivera',
            password: 'user123',
            role: 'customer',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
            status: 'active',
            createdAt: new Date().toISOString()
          },
          {
            id: 'usr_customer_short',
            phone: '222',
            email: 'alex@example.com',
            name: 'Alex Rivera (Dev)',
            password: 'user123',
            role: 'customer',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
            status: 'active',
            createdAt: new Date().toISOString()
          }
        ];
        localStorage.setItem('stor-registered-users', JSON.stringify(seedUsers));
      }
    }
  }, []);

  const setAuthState = (state: AuthState) => {
    setAuthStateState(state);
    localStorage.setItem(STORAGE_KEYS.STATE, state);
  };

  const login = async (phone: string, password: string): Promise<boolean> => {
    // Simulating API loading
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Look up user in database
    const storedUsersStr = localStorage.getItem('stor-registered-users');
    const usersList = storedUsersStr ? JSON.parse(storedUsersStr) : [];
    
    // Normalize phone number searches (trim whitespace)
    const matchedUser = usersList.find((u: any) => u.phone === phone.trim());

    if (!matchedUser) {
      throw new Error('Account not found with this phone number.');
    }

    if (matchedUser.password !== password) {
      throw new Error('Incorrect password.');
    }

    if (matchedUser.status === 'suspended') {
      throw new Error('This account has been suspended by an administrator.');
    }

    const matchedRole: UserRole = matchedUser.role;

    const loggedInUser: User = {
      id: matchedUser.id,
      email: matchedUser.email,
      phone: matchedUser.phone,
      name: matchedUser.name,
      role: matchedRole,
      createdAt: matchedUser.createdAt,
      status: matchedUser.status,
      boutiqueId: matchedUser.boutiqueId,
    };

    setUser(loggedInUser);
    setRole(matchedRole);
    setAuthState('otp'); // Go to Phone Verification (OTP placeholder) first
    return true;
  };

  const register = async (
    name: string,
    email: string,
    phone: string,
    password: string,
    selectedRole: UserRole
  ): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 1200));

    // Get current users and verify phone number is unique
    const storedUsersStr = localStorage.getItem('stor-registered-users');
    const usersList = storedUsersStr ? JSON.parse(storedUsersStr) : [];
    
    if (usersList.some((u: any) => u.phone === phone.trim())) {
      throw new Error('An account already exists with this phone number.');
    }

    const newUserId = `usr_${Math.random().toString(36).substr(2, 9)}`;
    const newBoutiqueId = selectedRole === 'seller' ? `btq_${Math.random().toString(36).substr(2, 9)}` : undefined;

    const newRegisteredUser = {
      id: newUserId,
      phone: phone.trim(),
      email,
      name,
      password,
      role: selectedRole,
      avatar: selectedRole === 'seller' 
        ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
        : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
      status: selectedRole === 'seller' ? 'pending' : 'active', // Sellers start pending admin approval
      boutiqueId: newBoutiqueId,
      createdAt: new Date().toISOString()
    };

    usersList.push(newRegisteredUser);
    localStorage.setItem('stor-registered-users', JSON.stringify(usersList));

    const mockUser: User = {
      id: newUserId,
      email,
      phone: phone.trim(),
      name,
      role: selectedRole,
      createdAt: newRegisteredUser.createdAt,
      status: newRegisteredUser.status as any,
      boutiqueId: newBoutiqueId,
      avatar: newRegisteredUser.avatar,
    };

    setUser(mockUser);
    setRole(selectedRole);
    setAuthState('otp'); // Go to OTP verification
    return true;
  };

  const verifyOtp = async (code: string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    // Accept any 4 or 6 digit code for the placeholder flow
    if (user) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      localStorage.setItem(STORAGE_KEYS.ROLE, role);
      setAuthState('authenticated');
      return true;
    }
    return false;
  };

  const forgotPassword = async (phone: string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    setAuthState('reset');
    return true;
  };

  const resetPassword = async (password: string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setAuthState('login');
    return true;
  };

  const logout = () => {
    setUser(null);
    setRole('customer');
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.ROLE);
    setAuthState('welcome');
  };

  const switchRole = (newRole: UserRole) => {
    setRole(newRole);
    localStorage.setItem(STORAGE_KEYS.ROLE, newRole);
    if (user) {
      const updatedUser = { ...user, role: newRole };
      setUser(updatedUser);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
    }
  };

  const completeOnboarding = () => {
    setAuthState('welcome');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        authState,
        setAuthState,
        login,
        register,
        verifyOtp,
        forgotPassword,
        resetPassword,
        logout,
        switchRole,
        completeOnboarding,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
