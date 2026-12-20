import type { Metadata } from "next";
import { PracticeHubPage } from "@/components/PracticeHubPage";

export const metadata: Metadata = { title: "Практика — CodeQuest" };

export default function Page() {
  return <PracticeHubPage />;
}
