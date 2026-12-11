import { AuthError, AuthErrorReason } from "@/domain/auth/AuthError";

const MESSAGES: Partial<Record<AuthErrorReason, string>> = {
  "invalid-credentials": "Email ou mot de passe incorrect.",
  "invalid-email": "Adresse email invalide.",
  "email-already-in-use": "Cette adresse email est déjà utilisée.",
  "weak-password": "Le mot de passe est trop faible.",
  "too-many-requests": "Trop de tentatives. Réessayez plus tard.",
  network: "Problème de connexion internet.",
};

// Message affiché à l'utilisateur pour une erreur d'authentification.
export const authErrorMessage = (error: unknown, fallback: string): string =>
  (error instanceof AuthError && MESSAGES[error.reason]) || fallback;
