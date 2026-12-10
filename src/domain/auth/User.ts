// Entité : l'utilisateur authentifié, réduit à ce dont le métier a besoin.
export type User = Readonly<{
  id: string;
  email: string | null;
}>;
