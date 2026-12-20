"use client";

import { useSyncExternalStore } from "react";
import { motivationStore } from "./store";

export function useMotivation() {
  return useSyncExternalStore(motivationStore.subscribe, motivationStore.getSnapshot, motivationStore.getServerSnapshot);
}
