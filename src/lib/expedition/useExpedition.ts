import { useSyncExternalStore } from "react";
import { EMPTY_EXPEDITION, expeditionStore, type ExpeditionData } from "./store";

export function useExpedition(): ExpeditionData {
  return useSyncExternalStore(expeditionStore.subscribe, expeditionStore.getSnapshot, () => EMPTY_EXPEDITION);
}
