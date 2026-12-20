import type { Metadata } from "next";
import { LearningPage } from "@/components/LearningPage";

export const metadata: Metadata = { title: "Обучение — CodeQuest" };

export default function Page() {
  return <LearningPage />;
}
