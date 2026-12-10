// Formatage des distances pour l'affichage.

export const formatDistance = (meters: number): string =>
  meters < 1000
    ? `${Math.round(meters / 10) * 10} m`
    : `${(meters / 1000).toFixed(1)} km`;

export const formatRadius = (meters: number): string =>
  meters >= 1000 ? `${meters / 1000} km` : `${meters} m`;
