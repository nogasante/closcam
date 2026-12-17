import { Home, type HomeDrill } from "@/components/home/Home";
import { getLevel } from "@/lib/levels";
import { getScenarios } from "@/lib/scenarios";

export default function HomePage() {
  const drills: HomeDrill[] = getScenarios().map((scenario) => ({
    id: scenario.id,
    number: scenario.number,
    title: scenario.title,
    brief: getLevel(scenario.id)?.setup ?? scenario.setup,
    surfaces: scenario.surfaces,
  }));
  return <Home drills={drills} />;
}
