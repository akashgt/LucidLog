export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isAnonymous?: boolean;
  emailVerified?: boolean;
  isDemo?: boolean;
}

export interface AuthContextType {
  user: AppUser | null;
  loading: boolean;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  handleGoogleCredential: (credentialJwt: string) => Promise<void>;
  signInAsDemo: () => Promise<void>;
  signInWithCustomIdentity: (email: string, displayName?: string) => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
  getIdToken: () => Promise<string | null>;
}
