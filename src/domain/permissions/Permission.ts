export type PermissionKey = "location" | "background" | "notifications";

export type PermissionState = Readonly<{
  granted: boolean;
  canAskAgain: boolean;
}>;

export type AppPermissions = Readonly<Record<PermissionKey, PermissionState>>;

export const PERMISSION_ORDER: readonly PermissionKey[] = [
  "location",
  "background",
  "notifications",
];

export const allGranted = (permissions: AppPermissions): boolean =>
  PERMISSION_ORDER.every((key) => permissions[key].granted);

export const combinePermissions = (
  permissions: AppPermissions,
): PermissionState => {
  const missing = PERMISSION_ORDER.filter((key) => !permissions[key].granted);
  return {
    granted: missing.length === 0,
    canAskAgain: missing.every((key) => permissions[key].canAskAgain),
  };
};

export const canRequest = (
  key: PermissionKey,
  permissions: AppPermissions,
): boolean => {
  const current = permissions[key];
  if (current.granted || !current.canAskAgain) return false;
  if (key === "background" && !permissions.location.granted) return false;
  return true;
};
