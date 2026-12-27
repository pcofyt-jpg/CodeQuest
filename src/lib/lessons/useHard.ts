import { useSyncExternalStore } from "react";
import { hardStore } from "./hard";

const EMPTY: string[] = [];

export function useHard(): string[] {
  return useSyncExternalStore(hardStore.subscribe, hardStore.getSnapshot, () => EMPTY);
}
