// Port : source du temps. Injectée dans les cas d'utilisation pour les rendre testables.
export interface Clock {
  now(): number;
}
