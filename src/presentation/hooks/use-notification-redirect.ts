import { router } from "expo-router";
import { useEffect } from "react";

import { container } from "@/di/container";

// Un tap sur une notification de rappel ouvre la carte de ce rappel.
export function useNotificationRedirect() {
  useEffect(
    () =>
      container.observeOpenedNotifications.execute(
        ({ opensPlaceMap, reminderId, placeId }) => {
          if (!opensPlaceMap) return;
          // On transmet le rappel et le lieu : la carte n'affiche que ceux-là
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
