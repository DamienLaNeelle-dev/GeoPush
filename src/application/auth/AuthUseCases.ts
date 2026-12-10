import { AuthGateway } from "@/domain/auth/AuthGateway";
import { User } from "@/domain/auth/User";
import { Unsubscribe } from "@/domain/shared/Subscription";

export class SignIn {
  constructor(private readonly auth: AuthGateway) {}

  execute(email: string, password: string): Promise<User> {
    return this.auth.signIn(email.trim(), password);
  }
}

// Inscription puis déconnexion : l'utilisateur doit se connecter lui-même.
export class SignUp {
  constructor(private readonly auth: AuthGateway) {}

  async execute(email: string, password: string): Promise<void> {
    await this.auth.signUp(email.trim(), password);
    await this.auth.signOut();
  }
}

export class SignOut {
  constructor(private readonly auth: AuthGateway) {}

  execute(): Promise<void> {
    return this.auth.signOut();
  }
}

export class ObserveAuthState {
  constructor(private readonly auth: AuthGateway) {}

  execute(onChange: (user: User | null) => void): Unsubscribe {
    return this.auth.observe(onChange);
  }
}
