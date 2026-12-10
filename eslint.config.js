// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

// Règle de dépendance de la Clean Architecture : une couche ne peut importer
// que les couches plus internes. Toute violation fait échouer `npx expo lint`.
const FRAMEWORKS = [
  'react',
  'react-native',
  'react-native-*',
  'expo',
  'expo-*',
  'firebase',
  'firebase/*',
  '@react-native-async-storage/*',
  '@react-native-community/*',
];

const forbid = (layers, message, extraPatterns = []) => [
  'error',
  {
    patterns: [
      {
        group: [...layers.map((layer) => `@/${layer}/*`), ...extraPatterns],
        message,
      },
    ],
  },
];

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    files: ['src/domain/**'],
    rules: {
      'no-restricted-imports': forbid(
        ['application', 'infrastructure', 'presentation', 'di', 'app'],
        'Le domaine ne dépend de rien : ni des autres couches, ni des frameworks.',
        FRAMEWORKS,
      ),
    },
  },
  {
    files: ['src/application/**'],
    rules: {
      'no-restricted-imports': forbid(
        ['infrastructure', 'presentation', 'di', 'app'],
        "Les cas d'utilisation ne dépendent que du domaine (ports).",
        FRAMEWORKS,
      ),
    },
  },
  {
    files: ['src/infrastructure/**'],
    ignores: ['src/infrastructure/location/geofencingTask.ts'],
    rules: {
      'no-restricted-imports': forbid(
        ['presentation', 'di', 'app'],
        "L'infrastructure implémente les ports du domaine, sans connaître l'UI.",
      ),
    },
  },
  {
    files: ['src/presentation/**', 'src/app/**'],
    rules: {
      'no-restricted-imports': forbid(
        ['infrastructure'],
        "L'UI passe par les cas d'utilisation (via @/di/container), jamais par l'infrastructure.",
      ),
    },
  },
]);
