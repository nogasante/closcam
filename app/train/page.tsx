import type { Metadata } from "next";
import { TrainPath, type PathDrill } from "@/components/train/TrainPath";
import { getRoom } from "@/lib/live/rooms";
import { getScenarios } from "@/lib/scenarios";

export const metadata: Metadata = {
  title: "Train",
};

export default function TrainPage() {
  const drills: PathDrill[] = getScenarios().map((scenario) => ({
    id: scenario.id,
    number: scenario.number,
    title: scenario.title,
    brief: getRoom(scenario.id)?.brief ?? scenario.setup,
    surfaces: scenario.surfaces,
  }));
  return <TrainPath drills={drills} />;
}
