import type { Metadata } from "next";
import { ExpeditionPage } from "@/components/expedition/ExpeditionPage";

export const metadata: Metadata = { title: "Экспедиция Кью — CodeQuest" };

export default function Page() {
  return <ExpeditionPage />;
}
