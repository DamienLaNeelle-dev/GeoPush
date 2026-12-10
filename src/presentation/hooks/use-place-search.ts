import { useCallback, useRef, useState } from "react";

import { container } from "@/di/container";
import { LocationPermissionDeniedError } from "@/domain/location/LocationProvider";
import { CategoryKey } from "@/domain/places/Category";
import { Place } from "@/domain/places/Place";
import { Coordinates } from "@/domain/shared/Coordinates";

// Position GPS actuelle (demande l'autorisation si besoin).
export const getCurrentPosition = () => container.getCurrentPosition.execute();

// Recherche des commerces autour d'un point (centre de la carte, sinon position GPS).
export function usePlaceSearch() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const lastRequest = useRef(0); // numéro de la dernière recherche lancée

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
        if (requestId !== lastRequest.current) return; // une recherche plus récente a été lancée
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
    lastRequest.current++; // invalide une éventuelle recherche en cours
    setLoading(false);
    setPlaces([]);
    setError(null);
    setSearched(false);
  }, []);

  return { places, loading, error, searched, search, reset };
}
