import { Unsubscribe } from "@/domain/shared/Subscription";

import { User } from "./User";

export interface AuthGateway {
  signIn(email: string, password: string): Promise<User>;
  signUp(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  observe(onChange: (user: User | null) => void): Unsubscribe;
}
