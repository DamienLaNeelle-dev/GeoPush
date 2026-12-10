import { container } from "@/di/container";

// Facade : cas d'utilisation d'authentification exposés aux écrans.
const authActions = {
  signIn: (email: string, password: string) =>
    container.signIn.execute(email, password),
  signUp: (email: string, password: string) =>
    container.signUp.execute(email, password),
  signOut: () => container.signOut.execute(),
};

export function useAuthActions() {
  return authActions;
}
