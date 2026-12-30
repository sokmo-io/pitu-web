import { memory, requests, uploads, waiting } from "~/data/compare";
import { VersusChart, type Group } from "./versus";

/** The same tests on the front page and on the Benchmarks page, so nothing is chosen for one of them. */
const groups: Group[] = [
  {
    title: "Speed",
    unit: "requests a second",
    better: "Longer",
    rows: [
      requests("Small answers", "1 KB, 64 requests at once", "h2:1:8:8"),
      requests("Small answers", "1 KB, 1,000 at once", "h2:1:1000:1"),
      requests("Large answers", "100 KB, 64 requests at once", "h2:100:8:8"),
      requests("Large answers", "100 KB, 1,000 at once", "h2:100:1000:1"),
      uploads("Uploads", "100 KB, 64 at once, nginx in memory", "h2:1up100:8:8"),
    ],
  },
  {
    title: "Waiting time",
    unit: "ms, for 99 of 100 requests",
    better: "Shorter",
    rows: [
      waiting("Steady load", "1 KB, 1,000 requests a second", "h2:1:1000:1:1000"),
      waiting("Full load, small answers", "1 KB, 1,000 at once", "h2:1:1000:1"),
      waiting("Full load, large answers", "100 KB, 1,000 at once", "h2:100:1000:1"),
    ],
  },
  {
    title: "Memory",
    unit: "MiB",
    better: "Shorter",
    rows: [
      memory("At rest", "no connection", "sites:1"),
      memory("Open connections", "1,000, no requests", "idle:h2:1000"),
      memory("Full load, large answers", "100 KB, 1,000 at once", "full:h2:100:1000:1"),
      memory("One minute later", "1,000 connections, no requests", "full:h2:100:1000:1", true),
    ],
  },
];

export function Overview() {
  return <VersusChart label="Pitu and nginx in the same tests" groups={groups} />;
}
