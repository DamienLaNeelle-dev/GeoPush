import { router } from "expo-router";
import { useEffect } from "react";

import { container } from "@/di/container";

export function useNotificationRedirect() {
  useEffect(
    () =>
      container.observeOpenedNotifications.execute(
        ({ opensPlaceMap, reminderId, placeId }) => {
          if (!opensPlaceMap) return;
          router.push({
            pathname: "/place-map",
            params: {
              mode: "view",
              reminderId: reminderId ?? undefined,
              placeId: placeId ?? undefined,
            },
          });
        },
      ),
    [],
  );
}
