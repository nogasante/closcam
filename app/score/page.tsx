import type { Metadata } from "next";
import { ScoreView } from "@/components/ScoreView";
import { getScenarios } from "@/lib/scenarios";

export const metadata: Metadata = {
  title: "Your trophies",
};

export default function ScorePage() {
  return <ScoreView total={getScenarios().length} />;
}
