import { useMemo } from "react";

import { container } from "@/di/container";
import { Reminder, ReminderDraft } from "@/domain/reminders/Reminder";
import { useAuth } from "@/presentation/context/AuthContext";

export function useReminderActions() {
  const { user } = useAuth();
  const userId = user?.id;

  return useMemo(() => {
    const requireUser = () => {
      if (!userId) throw new Error("Vous devez être connecté.");
      return userId;
    };
    return {
      create: async (draft: ReminderDraft) =>
        container.createReminder.execute(requireUser(), draft),
      update: async (reminder: Reminder, draft: ReminderDraft) =>
        container.updateReminder.execute(requireUser(), reminder, draft),
      setDone: async (reminder: Reminder, done: boolean) =>
        container.setReminderDone.execute(requireUser(), reminder, done),
      remove: async (reminder: Reminder) =>
        container.deleteReminder.execute(requireUser(), reminder.id),
    };
  }, [userId]);
}
