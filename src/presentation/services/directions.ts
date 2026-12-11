import { Alert, Linking, Platform } from "react-native";

const appleMapsUrl = (lat: number, lon: number, label?: string) => {
  const q = label ? `&q=${encodeURIComponent(label)}` : "";
  return `https://maps.apple.com/?daddr=${lat},${lon}&dirflg=w${q}`;
};

const googleMapsUrl = (lat: number, lon: number) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}&travelmode=walking`;

export const openDirections = (
  lat: number,
  lon: number,
  label?: string,
): Promise<void> => {
  if (Platform.OS !== "ios") return Linking.openURL(googleMapsUrl(lat, lon));

  return new Promise((resolve, reject) => {
    const open = (url: string) => () =>
      Linking.openURL(url).then(resolve, reject);

    Alert.alert(
      "Itinéraire",
      "Ouvrir avec :",
      [
        { text: "Plans", onPress: open(appleMapsUrl(lat, lon, label)) },
        { text: "Google Maps", onPress: open(googleMapsUrl(lat, lon)) },
        { text: "Annuler", style: "cancel", onPress: () => resolve() },
      ],
      { cancelable: true, onDismiss: () => resolve() },
    );
  });
};
