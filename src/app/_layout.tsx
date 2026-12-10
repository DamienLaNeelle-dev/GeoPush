import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ReactNode } from "react";
import { ActivityIndicator, View } from "react-native";

// Doit rester le premier import applicatif : enregistre la tâche de fond.
import "@/di/bootstrap";
import {
  PERMISSION_ORDER,
  PermissionKey,
} from "@/domain/permissions/Permission";
import {
  PermissionGate,
  PermissionItem,
} from "@/presentation/components/labo/PermissionGate";
import { IconName } from "@/presentation/components/ui/icon";
import { colors } from "@/presentation/constants/ui";
import { AuthProvider, useAuth } from "@/presentation/context/AuthContext";
import { ReminderDraftProvider } from "@/presentation/context/ReminderDraftContext";
import { useAppPermissions } from "@/presentation/hooks/use-app-permissions";
import { useGeofencingSync } from "@/presentation/hooks/use-geofencing-sync";
import { useNotificationRedirect } from "@/presentation/hooks/use-notification-redirect";

function GeofencingSync() {
  useGeofencingSync();
  return null;
}

// Position, position en arrière-plan et notifications : demandées au lancement,
// redemandées tant qu'elles ne sont pas toutes accordées.
const PERMISSION_LABELS: Record<
  PermissionKey,
  { label: string; description: string; icon: IconName }
> = {
  location: {
    icon: "location",
    label: "Position",
    description: "Pour trouver les commerces autour de vous.",
  },
  background: {
    icon: "locationBackground",
    label: "Position en arrière-plan (« Toujours »)",
    description:
      "Pour vous rappeler vos tâches près d'un lieu, même appli fermée.",
  },
  notifications: {
    icon: "bell",
    label: "Notifications",
    description: "Pour vous prévenir quand vous êtes près d'un lieu.",
  },
};

function AppPermissionGate({ children }: { children: ReactNode }) {
  const { permissions, combined, request, refresh } = useAppPermissions();
  const items: PermissionItem[] = PERMISSION_ORDER.map((key) => ({
    ...PERMISSION_LABELS[key],
    granted: permissions?.[key].granted ?? false,
  }));

  return (
    <PermissionGate
      title="Autorisations nécessaires"
      message="GeoPush a besoin de ces autorisations pour vous rappeler vos tâches au bon endroit."
      permission={combined}
      request={request}
      refresh={refresh}
      items={items}
    >
      {children}
    </PermissionGate>
  );
}

function RootNavigator() {
  const { loading } = useAuth();

  // Attendre que Firebase vérifie la session
  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="reminder-form" options={{ presentation: "modal" }} />
      <Stack.Screen
        name="place-map"
        options={{ presentation: "fullScreenModal" }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  useNotificationRedirect();
  return (
    <AuthProvider>
      {/* Fond clair partout : texte de la barre d'état en sombre */}
      <StatusBar style="dark" />
      <ReminderDraftProvider>
        {/* Rien ne démarre tant que les permissions ne sont pas accordées */}
        <AppPermissionGate>
          <GeofencingSync />
          <RootNavigator />
        </AppPermissionGate>
      </ReminderDraftProvider>
    </AuthProvider>
  );
}
