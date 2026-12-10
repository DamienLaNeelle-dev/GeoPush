import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  DocumentData,
  Firestore,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";

import { isCategoryKey } from "@/domain/places/Category";
import { SavedPlace } from "@/domain/places/Place";
import { NewReminder, Reminder } from "@/domain/reminders/Reminder";
import { ReminderRepository } from "@/domain/reminders/ReminderRepository";
import { Unsubscribe } from "@/domain/shared/Subscription";

// Mapper (couche anti-corruption) : document Firestore -> entité du domaine.
// Les anciens rappels avaient un champ `category` : on le convertit en `categories`.
export const toReminder = (id: string, data: DocumentData): Reminder => {
  const rawCategories: unknown[] =
    data.categories ?? (data.category ? [data.category] : []);
  const rawPlaces: SavedPlace[] = data.places ?? [];
  return {
    id,
    title: String(data.title ?? ""),
    categories: rawCategories.filter(isCategoryKey),
    places: rawPlaces.filter((place) => isCategoryKey(place.category)),
    radius: Number(data.radius ?? 0),
    status: data.status === "done" ? "done" : "active",
    createdAt: Number(data.createdAt ?? 0),
    completedAt: typeof data.completedAt === "number" ? data.completedAt : null,
  };
};

// Entité du domaine -> document Firestore (sans l'identifiant).
const toDocument = (reminder: NewReminder): DocumentData => ({
  title: reminder.title,
  categories: [...reminder.categories],
  places: reminder.places.map((place) => ({ ...place })),
  radius: reminder.radius,
  status: reminder.status,
  createdAt: reminder.createdAt,
  completedAt: reminder.completedAt,
});

// Chemin Firestore : users/{uid}/reminders/{reminderId}
export class FirestoreReminderRepository implements ReminderRepository {
  constructor(private readonly db: Firestore) {}

  private collectionOf(userId: string) {
    return collection(this.db, "users", userId, "reminders");
  }

  observeAll(
    userId: string,
    onChange: (reminders: Reminder[]) => void,
    onError: (error: Error) => void,
  ): Unsubscribe {
    const q = query(this.collectionOf(userId), orderBy("createdAt", "desc"));
    return onSnapshot(
      q,
      (snapshot) =>
        onChange(snapshot.docs.map((d) => toReminder(d.id, d.data()))),
      onError,
    );
  }

  async add(userId: string, reminder: NewReminder): Promise<void> {
    await addDoc(this.collectionOf(userId), toDocument(reminder));
  }

  async save(userId: string, { id, ...reminder }: Reminder): Promise<void> {
    await updateDoc(
      doc(this.db, "users", userId, "reminders", id),
      toDocument(reminder),
    );
  }

  async remove(userId: string, reminderId: string): Promise<void> {
    await deleteDoc(doc(this.db, "users", userId, "reminders", reminderId));
  }
}
