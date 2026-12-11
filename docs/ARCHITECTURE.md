# Architecture de GeoPush

GeoPush suit une **Clean Architecture** : le code est découpé en couches
concentriques, et **les dépendances pointent toujours vers l'intérieur**.
Le métier (rappels, lieux, zones) ne dépend ni de React, ni d'Expo, ni de
Firebase : on peut changer de base de données ou de fournisseur de cartes sans
toucher aux règles métier.

```
┌──────────────────────────────────────────────────────────────┐
│ Frameworks & Drivers : src/app (Expo Router), React Native,   │
│   Firebase, expo-location, expo-notifications, OpenStreetMap  │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ Interface Adapters : src/presentation, src/infrastructure │ │
│ │ ┌──────────────────────────────────────────────────────┐ │ │
│ │ │ Use Cases : src/application                           │ │ │
│ │ │ ┌──────────────────────────────────────────────────┐ │ │ │
│ │ │ │ Entities : src/domain                             │ │ │ │
│ │ │ └──────────────────────────────────────────────────┘ │ │ │
│ │ └──────────────────────────────────────────────────────┘ │ │
│ └──────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
          src/di : racine de composition (assemble le tout)
```

## Les couches

| Dossier | Rôle | Peut importer |
| --- | --- | --- |
| `src/domain/` | Entités, value objects, règles métier pures, **ports** (interfaces) | rien (ni framework, ni autre couche) |
| `src/application/` | Cas d'utilisation : orchestrent le domaine via les ports | `domain` |
| `src/infrastructure/` | Adaptateurs qui **implémentent** les ports (Firebase, Expo, OSM, AsyncStorage) | `domain`, frameworks |
| `src/presentation/` | Hooks, contextes et composants React | `domain`, `application`, `di` |
| `src/app/` | Routes Expo Router (écrans) | `domain`, `presentation`, `di` |
| `src/di/` | Racine de composition : instancie les adaptateurs et les injecte dans les cas d'utilisation | tout |

La règle de dépendance est **vérifiée automatiquement** : `eslint.config.js`
interdit, couche par couche, les imports vers une couche externe. Une
violation fait échouer `npx expo lint`.

## Bounded contexts (`src/domain/`)

| Contexte | Contenu |
| --- | --- |
| `reminders` | Agrégat `Reminder` (racine), `ReminderDraft`, règles de validation, transitions `complete` / `reopen`, port `ReminderRepository` |
| `places` | `CategoryKey`, `SavedPlace` / `Place`, tri par distance, port `PlaceSearchGateway` |
| `geofencing` | Planification des zones à partir des rappels, politique d'entrée de zone (anti-doublon de 15 min), ports `GeofenceMonitor` et `GeofenceStateStore` |
| `auth` | Entité `User`, `AuthError`, port `AuthGateway` |
| `permissions` | État des permissions et ordre des demandes, port `PermissionGateway` |
| `notifications` | `OpenedNotification`, port `NotificationGateway` |
| `location` | Port `LocationProvider` |
| `shared` | Value object `Coordinates` (+ distance de Haversine), port `Clock` |

## Flux d'un cas d'utilisation : entrée dans une zone

1. L'OS réveille l'appli : `infrastructure/location/geofencingTask.ts` reçoit
   l'événement expo et le traduit en `GeofenceEvent` du domaine.
2. Il appelle `container.handleGeofenceEvent.execute(event, regionId)`.
3. `HandleGeofenceEvent` (application) lit l'état via le port
   `GeofenceStateStore` et demande la décision à `evaluateGeofenceEvent`
   (domaine, fonction pure).
4. S'il faut notifier, il appelle le port `NotificationGateway`, implémenté
   par `ExpoNotificationGateway` (infrastructure).

## Design patterns utilisés

| Pattern | Où |
| --- | --- |
| **Repository** | `ReminderRepository` (port) / `FirestoreReminderRepository` |
| **Adapter** | Chaque classe de `src/infrastructure/` adapte une API externe à un port du domaine |
| **Dependency Injection** | Les cas d'utilisation reçoivent leurs dépendances par constructeur (`src/di/container.ts`) |
| **Singleton** | `container` : une seule instance par processus JS |
| **Factory** | `createReminder`, `createCoordinates` : seules façons de construire des objets valides |
| **Strategy** | `PlaceProvider` : `OverpassProvider` et `NominatimProvider` sont interchangeables |
| **Decorator** | `CachedPlaceSearchGateway` ajoute un cache à n'importe quel `PlaceSearchGateway` |
| **Observer** | `observeAll` (rappels en temps réel), `observe` (session), `onOpened` (notifications) |
| **Facade** | `useReminderActions`, `useAuthActions` : une API simple pour les écrans |
| **Anti-corruption layer** | Mappers `toReminder`, `toAuthError`, `toOpenedNotification`, `parseOverpass` |

## Ajouter une fonctionnalité

1. Modéliser la règle dans `src/domain/<contexte>/` (fonctions pures, sans framework).
2. Si une ressource externe est nécessaire, déclarer un **port** (interface) dans le domaine.
3. Écrire le cas d'utilisation dans `src/application/<contexte>/`.
4. Implémenter le port dans `src/infrastructure/`.
5. Le câbler dans `src/di/container.ts`.
6. L'exposer à l'UI via un hook de `src/presentation/hooks/`.
