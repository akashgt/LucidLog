import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  signInWithPopup,
  signInWithCredential,
  GoogleAuthProvider,
  signOut as fbSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured, testConnection } from '../services/firebase';
import { AppUser, AuthContextType } from '../types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_USER_KEY = 'lucidlog_active_auth_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(DEMO_USER_KEY);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          localStorage.removeItem(DEMO_USER_KEY);
        }
      }
    }
    // Default to unauthenticated/guest state - no hardcoded user identities
    return null;
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [sessionToken, setSessionToken] = useState<string | null>(() => {
    return sessionStorage.getItem('llog_session_token');
  });

  // Acquire cryptographic server-signed session token (OWASP A01 / A07)
  const obtainSignedToken = async (targetUser: { uid: string; email?: string | null; displayName?: string | null; isDemo?: boolean }): Promise<string | null> => {
    try {
      let idToken: string | undefined;
      if (auth.currentUser) {
        try {
          idToken = await auth.currentUser.getIdToken();
        } catch {}
      }

      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idToken,
          email: targetUser.email,
          displayName: targetUser.displayName,
          isDemo: targetUser.isDemo,
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (data.token) {
        setSessionToken(data.token);
        sessionStorage.setItem('llog_session_token', data.token);
        return data.token;
      }
    } catch (e) {
      console.warn('[AuthContext] Failed to acquire cryptographic session token:', e);
    }
    return null;
  };

  useEffect(() => {
    testConnection();

    if (!sessionStorage.getItem('llog_session_token') && user) {
      obtainSignedToken(user);
    }

    const unsubscribe = onAuthStateChanged(
      auth,
      async (fbUser: FirebaseUser | null) => {
        if (fbUser) {
          const authUser: AppUser = {
            uid: fbUser.uid,
            email: fbUser.email,
            displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
            photoURL: fbUser.photoURL,
            emailVerified: fbUser.emailVerified,
            isAnonymous: fbUser.isAnonymous,
            isDemo: false,
          };
          setUser(authUser);
          localStorage.setItem(DEMO_USER_KEY, JSON.stringify(authUser));
          await obtainSignedToken(authUser);
        }
        setLoading(false);
      },
      (err) => {
        console.warn('Auth state subscription notice:', err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleGoogleCredential = async (credentialJwt: string) => {
    setError(null);
    setLoading(true);
    try {
      // Decode JWT payload
      const base64Url = credentialJwt.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      const payload = JSON.parse(jsonPayload);

      const appUser: AppUser = {
        uid: `usr_google_${payload.sub || payload.email?.replace(/[^a-zA-Z0-9]/g, '_')}`,
        email: payload.email,
        displayName: payload.name || payload.email?.split('@')[0] || 'Google User',
        photoURL: payload.picture || null,
        emailVerified: payload.email_verified ?? true,
        isAnonymous: false,
        isDemo: false,
      };

      // Authenticate with Firebase using Google credential
      try {
        if (isFirebaseConfigured && auth) {
          const credential = GoogleAuthProvider.credential(credentialJwt);
          const fbResult = await signInWithCredential(auth, credential);
          if (fbResult.user) {
            appUser.uid = fbResult.user.uid;
          }
        }
      } catch (fbLinkErr) {
        console.warn('[Firebase Link] Direct credential link note:', fbLinkErr);
      }

      setUser(appUser);
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(appUser));
      await obtainSignedToken(appUser);
      setError(null);
    } catch (err: any) {
      console.error('Failed to parse Google credential:', err);
      setError('Unable to complete Google sign-in. You can enter your email to access your account.');
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    setError(null);
    setLoading(true);

    // 1. Try Google Identity Services (GIS) One Tap / Prompt first
    if (typeof window !== 'undefined' && (window as any).google?.accounts?.id) {
      try {
        (window as any).google.accounts.id.prompt((notification: any) => {
          if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
            console.log('Google One Tap not displayed:', notification.getNotDisplayedReason?.());
          }
        });
      } catch (err) {
        console.warn('Google One Tap prompt note:', err);
      }
    }

    // 2. Try Google Identity Services (GIS) Token Client
    if (typeof window !== 'undefined' && (window as any).google?.accounts?.oauth2) {
      try {
        const signedUser = await new Promise<AppUser>((resolve, reject) => {
          try {
            const tokenClient = (window as any).google.accounts.oauth2.initTokenClient({
              client_id: '459942140617-ng107khr04dm773fnrm0ejo41qui8562.apps.googleusercontent.com',
              scope: 'email profile openid',
              prompt: 'select_account',
              callback: async (resp: any) => {
                if (resp.error) {
                  return reject(new Error(resp.error_description || resp.error));
                }
                if (!resp.access_token) {
                  return reject(new Error('No access token returned from Google'));
                }
                try {
                  const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                    headers: { Authorization: `Bearer ${resp.access_token}` },
                  });
                  if (!userRes.ok) throw new Error('Failed to retrieve user profile from Google');
                  const profile = await userRes.json();
                  const appUser: AppUser = {
                    uid: `usr_google_${profile.sub || profile.email?.replace(/[^a-zA-Z0-9]/g, '_')}`,
                    email: profile.email,
                    displayName: profile.name || profile.email?.split('@')[0] || 'Google User',
                    photoURL: profile.picture || null,
                    emailVerified: profile.email_verified ?? true,
                    isAnonymous: false,
                    isDemo: false,
                  };
                  resolve(appUser);
                } catch (fetchErr) {
                  reject(fetchErr);
                }
              },
            });
            tokenClient.requestAccessToken({ prompt: 'select_account' });
          } catch (initErr) {
            reject(initErr);
          }
        });

        if (signedUser) {
          setUser(signedUser);
          localStorage.setItem(DEMO_USER_KEY, JSON.stringify(signedUser));
          await obtainSignedToken(signedUser);
          setLoading(false);
          return;
        }
      } catch (gisErr: any) {
        console.warn('[Google Identity Services] Token client note:', gisErr?.message || gisErr);
      }
    }

    let lastErrorMessage = '';

    // 3. Fallback to Firebase Google Popup
    try {
      if (isFirebaseConfigured) {
        googleProvider.setCustomParameters({ prompt: 'select_account' });
        const result = await signInWithPopup(auth, googleProvider);
        const signedInUser: AppUser = {
          uid: result.user.uid,
          email: result.user.email,
          displayName: result.user.displayName || result.user.email?.split('@')[0] || 'User',
          photoURL: result.user.photoURL,
          emailVerified: result.user.emailVerified,
          isAnonymous: result.user.isAnonymous,
          isDemo: false,
        };
        setUser(signedInUser);
        localStorage.setItem(DEMO_USER_KEY, JSON.stringify(signedInUser));
        await obtainSignedToken(signedInUser);
        setLoading(false);
        return;
      }
    } catch (fbErr: unknown) {
      const fbErrMsg = fbErr instanceof Error ? fbErr.message : String(fbErr);
      console.warn('Firebase signInWithPopup note:', fbErrMsg);
      lastErrorMessage = fbErrMsg;

      if (fbErrMsg.includes('auth/popup-closed-by-user')) {
        setError('Sign-in cancelled: Google account selection was closed.');
        setLoading(false);
        return;
      }

      if (fbErrMsg.includes('auth/popup-blocked')) {
        setError('Popup was blocked by your browser. Please allow popups or use the email sign-in below.');
        setLoading(false);
        return;
      }

      if (fbErrMsg.includes('auth/unauthorized-domain')) {
        setError('Domain authorization pending. Please use the direct email sign-in below.');
        setLoading(false);
        return;
      }

      if (fbErrMsg.includes('auth/internal-error')) {
        setError('Google sign-in was unable to complete. Please try again or sign in with your email.');
        setLoading(false);
        return;
      }
    }

    if (lastErrorMessage) {
      setError('Unable to complete Google sign-in. Please try again or sign in with your email.');
    } else {
      setError('Please choose a sign-in option below.');
    }
    setLoading(false);
  };

  const signInWithCustomIdentity = async (email: string, displayName?: string) => {
    setError(null);
    setLoading(true);
    try {
      const sanitizedEmail = email.trim().toLowerCase();
      if (!sanitizedEmail || !sanitizedEmail.includes('@')) {
        setError('Please enter a valid email address.');
        return;
      }

      const derivedName = displayName?.trim() || sanitizedEmail.split('@')[0] || 'User';
      
      // Deterministic UID based on sanitized email hash to preserve user state across logins
      let hash = 0;
      for (let i = 0; i < sanitizedEmail.length; i++) {
        hash = ((hash << 5) - hash + sanitizedEmail.charCodeAt(i)) | 0;
      }
      const safeHash = Math.abs(hash).toString(36);
      const cleanPrefix = sanitizedEmail.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 16);
      const cleanUid = `usr_${cleanPrefix}_${safeHash}`;

      const customUser: AppUser = {
        uid: cleanUid,
        email: sanitizedEmail,
        displayName: derivedName,
        photoURL: null,
        emailVerified: true,
        isDemo: false,
      };
      setUser(customUser);
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(customUser));
      await obtainSignedToken(customUser);
    } finally {
      setLoading(false);
    }
  };

  const signInAsDemo = async () => {
    setError(null);
    setLoading(true);
    try {
      const demoUid = 'usr_sec_preview_' + crypto.randomUUID().slice(0, 12);
      const demoUser: AppUser = {
        uid: demoUid,
        email: 'alex.chen@cyber-defense.corp',
        displayName: 'Alex Chen (Lead Architect)',
        photoURL: null,
        emailVerified: true,
        isDemo: true,
      };
      setUser(demoUser);
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser));
      await obtainSignedToken(demoUser);
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setError(null);
    setLoading(true);
    try {
      localStorage.removeItem(DEMO_USER_KEY);
      sessionStorage.removeItem('llog_session_token');
      setSessionToken(null);
      if (isFirebaseConfigured) {
        try {
          await fbSignOut(auth);
        } catch (e) {
          console.warn('Firebase signOut notice:', e);
        }
      }
      setUser(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Sign out error');
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => setError(null);

  const getIdToken = async (): Promise<string | null> => {
    if (auth.currentUser) {
      try {
        const token = await auth.currentUser.getIdToken(true);
        if (token) return token;
      } catch (err) {
        console.warn('Firebase token retrieval note:', err);
      }
    }
    if (sessionToken) {
      return sessionToken;
    }
    if (user?.uid) {
      return await obtainSignedToken(user);
    }
    return null;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        signInWithGoogle,
        handleGoogleCredential,
        signInAsDemo,
        signInWithCustomIdentity,
        signOut,
        clearError,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
