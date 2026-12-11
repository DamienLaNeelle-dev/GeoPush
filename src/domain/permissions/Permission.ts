// Les trois permissions dont GeoPush a besoin pour fonctionner.
export type PermissionKey = "location" | "background" | "notifications";

export type PermissionState = Readonly<{
  granted: boolean;
  // false = l'OS n'affichera plus la demande : seuls les réglages peuvent la rétablir
  canAskAgain: boolean;
}>;

export type AppPermissions = Readonly<Record<PermissionKey, PermissionState>>;

// Ordre des demandes : la position en arrière-plan exige la position au premier plan.
export const PERMISSION_ORDER: readonly PermissionKey[] = [
  "location",
  "background",
  "notifications",
];

export const allGranted = (permissions: AppPermissions): boolean =>
  PERMISSION_ORDER.every((key) => permissions[key].granted);

// Vue combinée : accordé si tout l'est ; on ne peut redemander que si l'OS
// accepte encore d'afficher chaque demande manquante.
export const combinePermissions = (
  permissions: AppPermissions,
): PermissionState => {
  const missing = PERMISSION_ORDER.filter((key) => !permissions[key].granted);
  return {
    granted: missing.length === 0,
    canAskAgain: missing.every((key) => permissions[key].canAskAgain),
  };
};

// Une permission peut-elle être demandée maintenant ?
export const canRequest = (
  key: PermissionKey,
  permissions: AppPermissions,
): boolean => {
  const current = permissions[key];
  if (current.granted || !current.canAskAgain) return false;
  // Sans la position au premier plan, l'OS refuse celle en arrière-plan
  if (key === "background" && !permissions.location.granted) return false;
  return true;
};
