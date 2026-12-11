import { CategoryKey } from "@/domain/places/Category";
import { SavedPlace } from "@/domain/places/Place";
import { PlaceSearchGateway } from "@/domain/places/PlaceSearchGateway";
import { Coordinates } from "@/domain/shared/Coordinates";

import { PlaceProvider } from "./PlaceProviders";

const STAGGER_DELAY = 3000; // si un fournisseur est lent, on lance le suivant après 3 s
const REQUEST_TIMEOUT = 15000; // 15 s max par fournisseur

// Course entre fournisseurs : ils sont essayés l'un après l'autre ; dès qu'un
// fournisseur échoue (ou tarde), le suivant démarre. Le premier qui répond gagne.
export class RacingPlaceSearchGateway implements PlaceSearchGateway {
  constructor(private readonly providers: readonly PlaceProvider[]) {}

  findAround(
    center: Coordinates,
    categories: readonly CategoryKey[],
    radius: number,
  ): Promise<SavedPlace[]> {
    const providers = this.providers;

    return new Promise((resolve, reject) => {
      const controllers = providers.map(() => new AbortController());
      const started: boolean[] = [];
      const timers: ReturnType<typeof setTimeout>[] = [];
      const failures: string[] = [];
      let settled = false;
      let finished = 0;

      if (providers.length === 0) {
        reject(new Error("Aucun service de recherche disponible."));
        return;
      }

      const stopAll = () => {
        timers.forEach(clearTimeout);
        controllers.forEach((c) => c.abort());
      };

      const start = async (i: number): Promise<void> => {
        const provider = providers[i];
        if (settled || !provider || started[i]) return;
        started[i] = true;

        // Si ce fournisseur est lent, on lance le suivant sans attendre la fin.
        timers.push(setTimeout(() => void start(i + 1), STAGGER_DELAY));
        const timeout = setTimeout(() => controllers[i].abort(), REQUEST_TIMEOUT);
        timers.push(timeout);

        try {
          const places = await provider.search(
            center,
            categories,
            radius,
            controllers[i].signal,
          );
          if (!settled) {
            settled = true;
            stopAll();
            resolve(places);
          }
        } catch (e: any) {
          if (!settled) {
            const message = String(e?.message ?? "erreur inconnue");
            const aborted =
              e?.name === "AbortError" || /cancel|abort|annulé/i.test(message);
            const detail = aborted ? "délai dépassé" : message;
            failures.push(`${provider.name} : ${detail}`);
            console.log(`[Recherche] ${provider.name} -> ${detail}`);
            void start(i + 1); // échec : on passe tout de suite au suivant
          }
        } finally {
          clearTimeout(timeout);
          finished++;
          if (!settled && finished === providers.length) {
            settled = true;
            stopAll();
            reject(
              new Error(
                `Aucun service de recherche n'a répondu :\n${failures.join("\n")}`,
              ),
            );
          }
        }
      };

      void start(0);
    });
  }
}
