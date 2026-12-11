import React, { createContext, ReactNode, useCallback, useContext, useState } from "react";

import { CategoryKey } from "@/domain/places/Category";
import { SavedPlace } from "@/domain/places/Place";
import { DEFAULT_RADIUS } from "@/domain/reminders/Reminder";

interface DraftContextType {
  categories: readonly CategoryKey[];
  chosenPlaces: readonly SavedPlace[];
  radius: number;
  setCategories: (categories: readonly CategoryKey[]) => void;
  setChosenPlaces: (places: readonly SavedPlace[]) => void;
  setRadius: (radius: number) => void;
  reset: () => void;
}

const ReminderDraftContext = createContext<DraftContextType | null>(null);

export const ReminderDraftProvider = ({ children }: { children: ReactNode }) => {
  const [categories, setCategories] = useState<readonly CategoryKey[]>([]);
  const [chosenPlaces, setChosenPlaces] = useState<readonly SavedPlace[]>([]);
  const [radius, setRadius] = useState<number>(DEFAULT_RADIUS);

  const reset = useCallback(() => {
    setCategories([]);
    setChosenPlaces([]);
    setRadius(DEFAULT_RADIUS);
  }, []);

  return (
    <ReminderDraftContext.Provider
      value={{ categories,
        chosenPlaces,
        radius,
        setCategories,
        setChosenPlaces,
        setRadius,
        reset,
      }}
    >
      {children}
    </ReminderDraftContext.Provider>
  );
};

export const useReminderDraft = (): DraftContextType => {
  const context = useContext(ReminderDraftContext);
  if (!context) {
    throw new Error("useReminderDraft doit être utilisé dans un ReminderDraftProvider");
  }
  return context;
};
