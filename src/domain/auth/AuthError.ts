// Erreurs d'authentification dans le langage du domaine (indépendantes de Firebase).
export type AuthErrorReason =
  | "invalid-credentials"
  | "invalid-email"
  | "email-already-in-use"
  | "weak-password"
  | "too-many-requests"
  | "network"
  | "unknown";

export class AuthError extends Error {
  constructor(
    readonly reason: AuthErrorReason,
    message?: string,
  ) {
    super(message ?? reason);
    this.name = "AuthError";
  }
}
