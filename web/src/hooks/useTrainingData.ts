import { useEffect, useState } from "react";
import {
  commitTrainingData,
  ensureTrainingData,
  getTrainingData,
  subscribeTrainingData,
} from "@/data/runtime";
import type { TrainingData } from "@/types/training";
import { USERS } from "@/data/seed";
import type { User } from "@/types/training";

export function useTrainingData() {
  const [, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeTrainingData(() => {
      if (active) setVersion((v) => v + 1);
    });
    ensureTrainingData();
    setVersion((v) => v + 1);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const data = getTrainingData();
  return {
    data,
    ready: data !== null,
    commit: commitTrainingData,
  };
}

export function useUser(): User | null {
  const { data } = useTrainingData();
  if (!data?.session.userId) return null;
  return (USERS as Record<string, User>)[data.session.userId] || null;
}
