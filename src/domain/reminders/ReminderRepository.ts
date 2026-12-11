import { Unsubscribe } from "@/domain/shared/Subscription";

import { NewReminder, Reminder } from "./Reminder";

// Port (pattern Repository) : persistance des rappels d'un utilisateur.
// Le domaine ignore tout de Firestore.
export interface ReminderRepository {
  // Écoute en temps réel (pattern Observer), du plus récent au plus ancien.
  observeAll(
    userId: string,
    onChange: (reminders: Reminder[]) => void,
    onError: (error: Error) => void,
  ): Unsubscribe;
  add(userId: string, reminder: NewReminder): Promise<void>;
  save(userId: string, reminder: Reminder): Promise<void>;
  remove(userId: string, reminderId: string): Promise<void>;
}
