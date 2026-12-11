import { useCallback, useRef, useState } from "react";

import { container } from "@/di/container";
import { LocationPermissionDeniedError } from "@/domain/location/LocationProvider";
import { CategoryKey } from "@/domain/places/Category";
import { Place } from "@/domain/places/Place";
import { Coordinates } from "@/domain/shared/Coordinates";

export const getCurrentPosition = () => container.getCurrentPosition.execute();

export function usePlaceSearch() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const lastRequest = useRef(0);

  const search = useCallback(
    async (
      categories: readonly CategoryKey[],
      center?: Coordinates,
      radius?: number,
    ) => {
      const requestId = ++lastRequest.current;
      setLoading(true);
      setError(null);

      try {
        const result = await container.searchNearbyPlaces.execute(
          categories,
          center,
          radius,
        );
        if (requestId !== lastRequest.current) return;
        setPlaces(result);
        setSearched(true);
      } catch (e: any) {
        if (requestId !== lastRequest.current) return;
        setPlaces([]);
        setSearched(false);
        setError(
          e instanceof LocationPermissionDeniedError
            ? "Autorisez la localisation dans les réglages de l'iPhone pour rechercher des commerces."
            : (e?.message ?? "Recherche impossible."),
        );
      } finally {
        if (requestId === lastRequest.current) setLoading(false);
      }
    },
    [],
  );

  const reset = useCallback(() => {
    lastRequest.current++;
    setLoading(false);
    setPlaces([]);
    setError(null);
    setSearched(false);
  }, []);

  return { places, loading, error, searched, search, reset };
}
