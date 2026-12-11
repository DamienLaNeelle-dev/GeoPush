import { useEffect } from "react";
import { AppState } from "react-native";

import { container } from "@/di/container";
import { useAuth } from "@/presentation/context/AuthContext";
import { useReminders } from "@/presentation/hooks/use-reminders";

// Garde les zones surveillées par l'OS en accord avec les rappels :
// à chaque changement de rappels et à chaque retour dans l'appli.
export function useGeofencingSync() {
  const { user, loading: authLoading } = useAuth();
  const { reminders, loading, error } = useReminders();

  useEffect(() => {
    if (authLoading || !user || loading || error) return;

    const synchronize = () => {
      container.syncGeofences.execute(reminders).catch((syncError) => {
        console.error("Impossible de synchroniser les zones GeoPush.", syncError);
      });
    };

    synchronize();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") synchronize();
    });
    return () => subscription.remove();
  }, [authLoading, error, loading, reminders, user]);
}
