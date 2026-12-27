import type { Metadata } from "next";
import { AdultReport } from "@/components/report/AdultReport";

export const metadata: Metadata = { title: "Показать взрослому — CodeQuest" };

export default function Page() {
  return <AdultReport />;
}
