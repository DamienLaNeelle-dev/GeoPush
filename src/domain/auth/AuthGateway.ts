import { Unsubscribe } from "@/domain/shared/Subscription";

import { User } from "./User";

// Port : fournisseur d'authentification (Firebase Auth en production).
// signIn / signUp lèvent une AuthError en cas d'échec.
export interface AuthGateway {
  signIn(email: string, password: string): Promise<User>;
  signUp(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  observe(onChange: (user: User | null) => void): Unsubscribe;
}
