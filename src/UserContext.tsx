import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db, doc, getDoc, setDoc, onAuthStateChanged, User, signInWithPopup, googleProvider, signOut } from './firebase';
import { UserProfile, Language, Theme } from './types';

type AppUser = Pick<User, 'uid' | 'displayName' | 'email' | 'photoURL'>;

interface UserContextType {
  user: AppUser | null;
  profile: UserProfile | null;
  loading: boolean;
  login: () => Promise<void>;
  loginWithCredentials: (id: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedLocal = localStorage.getItem('zenkyo_local_admin_session');
    if (storedLocal) {
      try {
        const parsed = JSON.parse(storedLocal) as { user: AppUser; profile: UserProfile };
        setUser(parsed.user);
        setProfile(parsed.profile);
        setLoading(false);
      } catch {
        localStorage.removeItem('zenkyo_local_admin_session');
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (!u && storedLocal) {
        return;
      }
      setUser(u);
      if (u) {
        const userDoc = await getDoc(doc(db, 'users', u.uid));
        if (userDoc.exists()) {
          setProfile(userDoc.data() as UserProfile);
        } else {
          const newProfile: UserProfile = {
            uid: u.uid,
            displayName: u.displayName,
            email: u.email,
            photoURL: u.photoURL,
            language: 'en',
            theme: 'dark',
            streak: 0,
            lastActive: new Date().toISOString(),
            xp: 0,
            level: 1,
            role: 'user'
          };
          await setDoc(doc(db, 'users', u.uid), newProfile);
          setProfile(newProfile);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const login = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const loginWithCredentials = async (id: string, password: string) => {
    const trimmedId = id.trim();

    if (trimmedId === 'admin' && password === 'admin1') {
      const localUser: AppUser = {
        uid: 'local_admin',
        displayName: 'Admin',
        email: 'admin@zenkyo.local',
        photoURL: null
      };

      const localProfile: UserProfile = {
        uid: localUser.uid,
        displayName: localUser.displayName,
        email: localUser.email,
        photoURL: localUser.photoURL,
        language: 'en',
        theme: 'dark',
        streak: 0,
        lastActive: new Date().toISOString(),
        xp: 0,
        level: 1,
        role: 'admin'
      };

      setUser(localUser);
      setProfile(localProfile);
      localStorage.setItem('zenkyo_local_admin_session', JSON.stringify({ user: localUser, profile: localProfile }));
      return;
    }

    throw new Error('Invalid ID or password');
  };

  const logout = async () => {
    if (auth.currentUser) {
      await signOut(auth);
    }
    localStorage.removeItem('zenkyo_local_admin_session');
    setUser(null);
    setProfile(null);
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (user) {
      const updated = { ...profile, ...data } as UserProfile;
      await setDoc(doc(db, 'users', user.uid), updated, { merge: true });
      setProfile(updated);
    }
  };

  return (
    <UserContext.Provider value={{ user, profile, loading, login, loginWithCredentials, logout, updateProfile }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
