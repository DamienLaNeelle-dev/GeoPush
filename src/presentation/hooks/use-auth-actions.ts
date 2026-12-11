import { container } from "@/di/container";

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
