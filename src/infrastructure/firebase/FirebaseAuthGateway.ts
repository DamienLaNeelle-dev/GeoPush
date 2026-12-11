import {
  Auth,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User as FirebaseUser,
} from "firebase/auth";

import { AuthError, AuthErrorReason } from "@/domain/auth/AuthError";
import { AuthGateway } from "@/domain/auth/AuthGateway";
import { User } from "@/domain/auth/User";
import { Unsubscribe } from "@/domain/shared/Subscription";

// Adapter : traduit l'utilisateur Firebase en entité du domaine.
const toUser = (user: FirebaseUser): User => ({
  id: user.uid,
  email: user.email,
});

// Couche anti-corruption : codes d'erreur Firebase -> erreurs du domaine.
const REASONS: Record<string, AuthErrorReason> = {
  "auth/invalid-credential": "invalid-credentials",
  "auth/invalid-email": "invalid-email",
  "auth/email-already-in-use": "email-already-in-use",
  "auth/weak-password": "weak-password",
  "auth/too-many-requests": "too-many-requests",
  "auth/network-request-failed": "network",
};

export const toAuthError = (error: unknown): AuthError => {
  const code = (error as { code?: unknown } | null)?.code;
  const reason = (typeof code === "string" && REASONS[code]) || "unknown";
  return new AuthError(
    reason,
    error instanceof Error ? error.message : undefined,
  );
};

export class FirebaseAuthGateway implements AuthGateway {
  constructor(private readonly auth: Auth) {}

  async signIn(email: string, password: string): Promise<User> {
    try {
      const result = await signInWithEmailAndPassword(this.auth, email, password);
      return toUser(result.user);
    } catch (error) {
      throw toAuthError(error);
    }
  }

  async signUp(email: string, password: string): Promise<void> {
    try {
      await createUserWithEmailAndPassword(this.auth, email, password);
    } catch (error) {
      throw toAuthError(error);
    }
  }

  signOut(): Promise<void> {
    return signOut(this.auth);
  }

  observe(onChange: (user: User | null) => void): Unsubscribe {
    return onAuthStateChanged(this.auth, (user) =>
      onChange(user ? toUser(user) : null),
    );
  }
}
