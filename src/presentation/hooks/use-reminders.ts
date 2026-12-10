import { useEffect, useMemo, useState } from "react";

import { container } from "@/di/container";
import { isActive, Reminder } from "@/domain/reminders/Reminder";
import { useAuth } from "@/presentation/context/AuthContext";

// Fournit les rappels de l'utilisateur connecté, déjà séparés en actifs / terminés.
export function useReminders() {
  const { user } = useAuth();
  const userId = user?.id;

  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setReminders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    return container.observeReminders.execute(
      userId,
      (data) => {
        setReminders(data);
        setError(null);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );
  }, [userId]);

  const active = useMemo(() => reminders.filter(isActive), [reminders]);
  const done = useMemo(
    () => reminders.filter((r) => !isActive(r)),
    [reminders],
  );

  return { reminders, active, done, loading, error };
}
