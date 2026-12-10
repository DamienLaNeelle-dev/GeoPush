// Value object : un point GPS. Immuable, comparé par valeur, toujours valide.
export type Coordinates = Readonly<{
  latitude: number;
  longitude: number;
}>;

export class InvalidCoordinatesError extends Error {
  constructor(latitude: number, longitude: number) {
    super(`Coordonnées invalides : ${latitude}, ${longitude}`);
    this.name = "InvalidCoordinatesError";
  }
}

// Factory : seule façon « sûre » de construire des coordonnées.
export const createCoordinates = (
  latitude: number,
  longitude: number,
): Coordinates => {
  const valid =
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180;
  if (!valid) throw new InvalidCoordinatesError(latitude, longitude);
  return Object.freeze({ latitude, longitude });
};

export const sameCoordinates = (a: Coordinates, b: Coordinates): boolean =>
  a.latitude === b.latitude && a.longitude === b.longitude;

const EARTH_RADIUS_METERS = 6371000;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

// Distance à vol d'oiseau entre deux points (formule de Haversine), en mètres.
export const distanceInMeters = (a: Coordinates, b: Coordinates): number => {
  const dLat = toRadians(b.latitude - a.latitude);
  const dLon = toRadians(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.latitude)) *
      Math.cos(toRadians(b.latitude)) *
      Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(h));
};
