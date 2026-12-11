import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { container } from "@/di/container";
import {
  AppPermissions,
  combinePermissions,
} from "@/domain/permissions/Permission";

export function useAppPermissions() {
  const [permissions, setPermissions] = useState<AppPermissions | null>(null);
  const requesting = useRef(false);

  const run = useCallback((action: () => Promise<AppPermissions>) => {
    if (requesting.current) return Promise.resolve();
    requesting.current = true;
    return action()
      .then(setPermissions)
      .catch((error) =>
        console.error("Impossible de vérifier les permissions.", error),
      )
      .finally(() => {
        requesting.current = false;
      });
  }, []);

  const request = useCallback(
    () => run(() => container.requestMissingPermissions.execute()),
    [run],
  );
  const refresh = useCallback(
    () => run(() => container.getPermissions.execute()),
    [run],
  );

  useEffect(() => {
    void request();
  }, [request]);

  const combined = useMemo(
    () => (permissions ? combinePermissions(permissions) : null),
    [permissions],
  );

  return { permissions, combined, request, refresh };
}
