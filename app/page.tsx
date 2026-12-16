import { Home, type HomeDrill } from "@/components/home/Home";
import { getRoom } from "@/lib/live/rooms";
import { getScenarios } from "@/lib/scenarios";

export default function HomePage() {
  const drills: HomeDrill[] = getScenarios().map((scenario) => ({
    id: scenario.id,
    number: scenario.number,
    title: scenario.title,
    brief: getRoom(scenario.id)?.brief ?? scenario.setup,
    surfaces: scenario.surfaces,
  }));
  return <Home drills={drills} />;
}
