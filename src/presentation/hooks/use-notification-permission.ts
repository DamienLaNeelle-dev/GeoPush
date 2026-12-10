import { useCallback, useEffect, useState } from "react";

import { container } from "@/di/container";
import { PermissionState } from "@/domain/permissions/Permission";

export function useNotificationPermission() {
  const [permission, setPermission] = useState<PermissionState | null>(null);

  const refresh = useCallback(async () => {
    const state = await container.getPermission.execute("notifications");
    setPermission(state);
    return state;
  }, []);

  const request = useCallback(async () => {
    const state = await container.requestPermission.execute("notifications");
    setPermission(state);
    return state;
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return [permission, request, refresh] as const;
}
