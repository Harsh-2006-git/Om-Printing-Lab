'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { SessionProvider, useSession, signIn, signOut } from 'next-auth/react';
import { CustomFrameConfig, Order, UserAddress } from '@/types';
import { AuthProviderType, UserRole } from '@/types/next-auth';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role?: UserRole;
  provider?: AuthProviderType;
  phone?: string;
  alternatePhone?: string;
  addresses?: UserAddress[];
  createdAt?: string;
}

export interface SavedDesign {
  id: string;
  name: string;
  date: string;
  config: CustomFrameConfig;
}

export interface AuthActionResult {
  success: boolean;
  error?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  isProfileLoading: boolean;
  loginWithCredentials: (email: string, password: string) => Promise<AuthActionResult>;
  registerWithCredentials: (
    name: string,
    email: string,
    password: string
  ) => Promise<AuthActionResult>;
  loginWithGoogle: (callbackUrl?: string) => Promise<void>;
  logout: () => Promise<void>;
  isLoginModalOpen: boolean;
  openLoginModal: (mode?: 'login' | 'register') => void;
  closeLoginModal: () => void;
  loginModalMode: 'login' | 'register';
  // Profile & Contact
  updateProfile: (patch: {
    name: string;
    phone?: string;
    alternatePhone?: string;
  }) => Promise<AuthActionResult>;
  refreshProfile: () => Promise<void>;
  // Saved Addresses
  addresses: UserAddress[];
  addAddress: (addr: Omit<UserAddress, 'id'>) => Promise<AuthActionResult>;
  updateAddress: (
    id: string,
    patch: Partial<Omit<UserAddress, 'id'>>
  ) => Promise<AuthActionResult>;
  deleteAddress: (id: string) => Promise<AuthActionResult>;
  setDefaultAddress: (id: string) => Promise<AuthActionResult>;
  // Orders
  orders: Order[];
  isOrdersLoading: boolean;
  refreshOrders: () => Promise<void>;
  addOrder: (order: Order) => void;
  // Saved designs & wishlist
  savedDesigns: SavedDesign[];
  saveDesign: (name: string, config: CustomFrameConfig) => void;
  deleteSavedDesign: (id: string) => void;
  wishlist: string[];
  isWishlistLoading: boolean;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
  clearWishlist: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AuthInnerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { data: session, status } = useSession();
  const [profileData, setProfileData] = useState<Partial<UserProfile> | null>(null);
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [isProfileLoading, setIsProfileLoading] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);

  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);
  const [wishlistLoaded, setWishlistLoaded] = useState(false);
  const syncedWishlistUserRef = useRef<string | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginModalMode, setLoginModalMode] = useState<'login' | 'register'>('login');

  useEffect(() => {
    try {
      const storedDesigns = localStorage.getItem('om_atelier_designs');
      if (storedDesigns) setSavedDesigns(JSON.parse(storedDesigns));
      const storedWishlist = localStorage.getItem('om_atelier_wishlist');
      if (storedWishlist) {
        const parsed = JSON.parse(storedWishlist);
        if (Array.isArray(parsed)) {
          setWishlist(parsed.filter((id): id is string => typeof id === 'string' && id.trim().length > 0));
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setWishlistLoaded(true);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (status !== 'authenticated') return;
    setIsProfileLoading(true);
    try {
      const res = await fetch('/api/user/profile', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setProfileData({
            name: data.user.name,
            phone: data.user.phone || '',
            alternatePhone: data.user.alternatePhone || '',
            avatar: data.user.image || undefined,
            createdAt: data.user.createdAt,
          });
          setAddresses(Array.isArray(data.user.addresses) ? data.user.addresses : []);
        }
      }
    } catch {
      // ignore transient error
    } finally {
      setIsProfileLoading(false);
    }
  }, [status]);

  const refreshOrders = useCallback(async () => {
    if (status !== 'authenticated') return;
    setIsOrdersLoading(true);
    try {
      const res = await fetch('/api/orders', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.orders)) {
          setOrders(data.orders);
        }
      }
    } catch {
      // ignore transient error
    } finally {
      setIsOrdersLoading(false);
    }
  }, [status]);

  // Hydrate server profile, addresses, orders, and merge wishlist whenever auth session becomes active
  useEffect(() => {
    if (status === 'authenticated' && session?.user?.id) {
      refreshProfile();
      refreshOrders();
    } else if (status === 'unauthenticated') {
      setProfileData(null);
      setAddresses([]);
      setOrders([]);
      syncedWishlistUserRef.current = null;
    }
  }, [status, session?.user?.id, refreshProfile, refreshOrders]);

  // Merge guest localStorage wishlist into MongoDB wishlist on sign-in
  useEffect(() => {
    if (!wishlistLoaded) return;
    if (status !== 'authenticated' || !session?.user?.id) return;
    if (syncedWishlistUserRef.current === session.user.id) return;
    syncedWishlistUserRef.current = session.user.id;

    (async () => {
      setIsWishlistLoading(true);
      try {
        const res = await fetch('/api/user/wishlist', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        const serverIds: string[] = Array.isArray(data.wishlist) ? data.wishlist : [];

        let localIds: string[] = [];
        try {
          const raw = localStorage.getItem('om_atelier_wishlist');
          const parsed = raw ? JSON.parse(raw) : [];
          if (Array.isArray(parsed)) {
            localIds = parsed.filter((id): id is string => typeof id === 'string' && id.trim().length > 0);
          }
        } catch {
          // ignore
        }

        const merged = Array.from(new Set([...localIds, ...serverIds])).slice(0, 100);
        setWishlist(merged);
        try {
          localStorage.setItem('om_atelier_wishlist', JSON.stringify(merged));
        } catch {
          // ignore
        }

        if (merged.length !== serverIds.length || merged.some((id, i) => id !== serverIds[i])) {
          await fetch('/api/user/wishlist', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ wishlist: merged }),
          });
        }
      } catch {
        // ignore transient error
      } finally {
        setIsWishlistLoading(false);
      }
    })();
  }, [wishlistLoaded, status, session?.user?.id]);

  const user = useMemo<UserProfile | null>(() => {
    if (!session?.user?.email) return null;
    return {
      id: session.user.id,
      name: profileData?.name || session.user.name || session.user.email.split('@')[0],
      email: session.user.email,
      avatar: profileData?.avatar || session.user.image || undefined,
      role: session.user.role,
      provider: session.user.provider,
      phone: profileData?.phone || '',
      alternatePhone: profileData?.alternatePhone || '',
      addresses,
      createdAt: profileData?.createdAt,
    };
  }, [session, profileData, addresses]);

  const loginWithCredentials = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      try {
        const res = await signIn('credentials', {
          email: email.trim().toLowerCase(),
          password,
          redirect: false,
        });

        if (!res) {
          return { success: false, error: 'Unable to sign in. Please try again.' };
        }
        if (res.error) {
          const message =
            res.error === 'CredentialsSignin' ? 'Invalid email or password.' : res.error;
          return { success: false, error: message };
        }
        return { success: true };
      } catch {
        return { success: false, error: 'Network error. Please try again.' };
      }
    },
    []
  );

  const registerWithCredentials = useCallback(
    async (name: string, email: string, password: string): Promise<AuthActionResult> => {
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          return {
            success: false,
            error: data?.error || 'Could not create your account. Please try again.',
          };
        }

        return await loginWithCredentials(email, password);
      } catch {
        return { success: false, error: 'Network error. Please try again.' };
      }
    },
    [loginWithCredentials]
  );

  const loginWithGoogle = useCallback(async (callbackUrl?: string) => {
    await signIn('google', {
      callbackUrl: callbackUrl || (typeof window !== 'undefined' ? window.location.href : '/account'),
    });
  }, []);

  const logout = useCallback(async () => {
    setProfileData(null);
    setAddresses([]);
    setOrders([]);
    setWishlist([]);
    syncedWishlistUserRef.current = null;
    try {
      localStorage.removeItem('om_atelier_wishlist');
    } catch {
      // ignore
    }
    await signOut({ redirect: false });
  }, []);

  const updateProfile = useCallback(
    async (patch: {
      name: string;
      phone?: string;
      alternatePhone?: string;
    }): Promise<AuthActionResult> => {
      try {
        const res = await fetch('/api/user/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        });
        const data = await res.json();
        if (!res.ok) {
          return { success: false, error: data?.error || 'Could not update profile.' };
        }
        if (data.user) {
          setProfileData({
            name: data.user.name,
            phone: data.user.phone || '',
            alternatePhone: data.user.alternatePhone || '',
            avatar: data.user.image || undefined,
            createdAt: data.user.createdAt,
          });
        }
        return { success: true };
      } catch {
        return { success: false, error: 'Network error. Please try again.' };
      }
    },
    []
  );

  const addAddress = useCallback(
    async (addr: Omit<UserAddress, 'id'>): Promise<AuthActionResult> => {
      try {
        const res = await fetch('/api/user/addresses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(addr),
        });
        const data = await res.json();
        if (!res.ok) {
          return { success: false, error: data?.error || 'Could not save address.' };
        }
        setAddresses(data.addresses || []);
        if (addr.phone) {
          setProfileData((prev) => (prev ? { ...prev, phone: prev.phone || addr.phone } : prev));
        }
        return { success: true };
      } catch {
        return { success: false, error: 'Network error. Please try again.' };
      }
    },
    []
  );

  const updateAddress = useCallback(
    async (id: string, patch: Partial<Omit<UserAddress, 'id'>>): Promise<AuthActionResult> => {
      try {
        const res = await fetch(`/api/user/addresses/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        });
        const data = await res.json();
        if (!res.ok) {
          return { success: false, error: data?.error || 'Could not update address.' };
        }
        setAddresses(data.addresses || []);
        return { success: true };
      } catch {
        return { success: false, error: 'Network error. Please try again.' };
      }
    },
    []
  );

  const deleteAddress = useCallback(async (id: string): Promise<AuthActionResult> => {
    try {
      const res = await fetch(`/api/user/addresses/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data?.error || 'Could not delete address.' };
      }
      setAddresses(data.addresses || []);
      return { success: true };
    } catch {
      return { success: false, error: 'Network error. Please try again.' };
    }
  }, []);

  const setDefaultAddress = useCallback(
    async (id: string): Promise<AuthActionResult> => updateAddress(id, { isDefault: true }),
    [updateAddress]
  );

  const openLoginModal = useCallback((mode: 'login' | 'register' = 'login') => {
    setLoginModalMode(mode);
    setIsLoginModalOpen(true);
  }, []);

  const closeLoginModal = useCallback(() => {
    setIsLoginModalOpen(false);
  }, []);

  const addOrder = useCallback((order: Order) => {
    setOrders((prev) => {
      const filtered = prev.filter((o) => o.id !== order.id);
      return [order, ...filtered];
    });
  }, []);

  const saveDesign = useCallback((name: string, config: CustomFrameConfig) => {
    const newDesign: SavedDesign = {
      id: 'dsg_' + Date.now(),
      name,
      date: new Date().toISOString().split('T')[0],
      config,
    };
    setSavedDesigns((prev) => {
      const next = [newDesign, ...prev];
      try {
        localStorage.setItem('om_atelier_designs', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const deleteSavedDesign = useCallback((id: string) => {
    setSavedDesigns((prev) => {
      const next = prev.filter((d) => d.id !== id);
      try {
        localStorage.setItem('om_atelier_designs', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const persistLocalWishlist = useCallback((ids: string[]) => {
    try {
      localStorage.setItem('om_atelier_wishlist', JSON.stringify(ids));
    } catch {
      // ignore
    }
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const toggleWishlist = useCallback(
    (productId: string) => {
      const cleanId = productId.trim();
      if (!cleanId) return;

      let prevSnapshot: string[] = [];
      setWishlist((prev) => {
        prevSnapshot = prev;
        const next = prev.includes(cleanId)
          ? prev.filter((id) => id !== cleanId)
          : [cleanId, ...prev];
        persistLocalWishlist(next);
        return next;
      });

      if (status === 'authenticated' && session?.user?.id) {
        fetch('/api/user/wishlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId: cleanId }),
        })
          .then(async (res) => {
            if (!res.ok) throw new Error('Failed');
            const data = await res.json();
            if (Array.isArray(data.wishlist)) {
              setWishlist(data.wishlist);
              persistLocalWishlist(data.wishlist);
            }
          })
          .catch(() => {
            setWishlist(prevSnapshot);
            persistLocalWishlist(prevSnapshot);
          });
      }
    },
    [status, session?.user?.id, persistLocalWishlist]
  );

  const removeFromWishlist = useCallback(
    (productId: string) => {
      const cleanId = productId.trim();
      if (!cleanId) return;

      let prevSnapshot: string[] = [];
      setWishlist((prev) => {
        prevSnapshot = prev;
        const next = prev.filter((id) => id !== cleanId);
        persistLocalWishlist(next);
        return next;
      });

      if (status === 'authenticated' && session?.user?.id) {
        fetch(`/api/user/wishlist?productId=${encodeURIComponent(cleanId)}`, {
          method: 'DELETE',
        })
          .then(async (res) => {
            if (!res.ok) throw new Error('Failed');
            const data = await res.json();
            if (Array.isArray(data.wishlist)) {
              setWishlist(data.wishlist);
              persistLocalWishlist(data.wishlist);
            }
          })
          .catch(() => {
            setWishlist(prevSnapshot);
            persistLocalWishlist(prevSnapshot);
          });
      }
    },
    [status, session?.user?.id, persistLocalWishlist]
  );

  const clearWishlist = useCallback(() => {
    let prevSnapshot: string[] = [];
    setWishlist((prev) => {
      prevSnapshot = prev;
      persistLocalWishlist([]);
      return [];
    });

    if (status === 'authenticated' && session?.user?.id) {
      fetch('/api/user/wishlist', { method: 'DELETE' })
        .then(async (res) => {
          if (!res.ok) throw new Error('Failed');
        })
        .catch(() => {
          setWishlist(prevSnapshot);
          persistLocalWishlist(prevSnapshot);
        });
    }
  }, [status, session?.user?.id, persistLocalWishlist]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: status === 'authenticated' && !!user,
        isAuthLoading: status === 'loading',
        isProfileLoading,
        loginWithCredentials,
        registerWithCredentials,
        loginWithGoogle,
        logout,
        isLoginModalOpen,
        openLoginModal,
        closeLoginModal,
        loginModalMode,
        updateProfile,
        refreshProfile,
        addresses,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
        orders,
        isOrdersLoading,
        refreshOrders,
        addOrder,
        savedDesigns,
        saveDesign,
        deleteSavedDesign,
        wishlist,
        isWishlistLoading,
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <SessionProvider>
      <AuthInnerProvider>{children}</AuthInnerProvider>
    </SessionProvider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
