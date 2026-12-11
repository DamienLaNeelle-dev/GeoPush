import {
  completeReminder,
  createReminder,
  Reminder,
  ReminderDraft,
  reopenReminder,
  reviseReminder,
} from "@/domain/reminders/Reminder";
import { ReminderRepository } from "@/domain/reminders/ReminderRepository";
import { Clock } from "@/domain/shared/Clock";
import { Unsubscribe } from "@/domain/shared/Subscription";

export class ObserveReminders {
  constructor(private readonly reminders: ReminderRepository) {}

  execute(
    userId: string,
    onChange: (reminders: Reminder[]) => void,
    onError: (error: Error) => void,
  ): Unsubscribe {
    return this.reminders.observeAll(userId, onChange, onError);
  }
}

export class CreateReminder {
  constructor(
    private readonly reminders: ReminderRepository,
    private readonly clock: Clock,
  ) {}

  // Lève InvalidReminderError si le brouillon est incomplet.
  execute(userId: string, draft: ReminderDraft): Promise<void> {
    return this.reminders.add(userId, createReminder(draft, this.clock.now()));
  }
}

export class UpdateReminder {
  constructor(private readonly reminders: ReminderRepository) {}

  // Lève InvalidReminderError si le brouillon est incomplet.
  execute(userId: string, reminder: Reminder, draft: ReminderDraft): Promise<void> {
    return this.reminders.save(userId, reviseReminder(reminder, draft));
  }
}

export class SetReminderDone {
  constructor(
    private readonly reminders: ReminderRepository,
    private readonly clock: Clock,
  ) {}

  execute(userId: string, reminder: Reminder, done: boolean): Promise<void> {
    const next = done
      ? completeReminder(reminder, this.clock.now())
      : reopenReminder(reminder);
    return this.reminders.save(userId, next);
  }
}

export class DeleteReminder {
  constructor(private readonly reminders: ReminderRepository) {}

  execute(userId: string, reminderId: string): Promise<void> {
    return this.reminders.remove(userId, reminderId);
  }
}
