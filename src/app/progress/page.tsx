import type { Metadata } from "next";
import { ProgressPage } from "@/components/ProgressPage";

export const metadata: Metadata = { title: "Прогресс — CodeQuest" };

export default function Page() {
  return <ProgressPage />;
}
