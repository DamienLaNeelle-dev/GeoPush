import { Unsubscribe } from "@/domain/shared/Subscription";

import { NewReminder, Reminder } from "./Reminder";

export interface ReminderRepository {
  observeAll(
    userId: string,
    onChange: (reminders: Reminder[]) => void,
    onError: (error: Error) => void,
  ): Unsubscribe;
  add(userId: string, reminder: NewReminder): Promise<void>;
  save(userId: string, reminder: Reminder): Promise<void>;
  remove(userId: string, reminderId: string): Promise<void>;
}
