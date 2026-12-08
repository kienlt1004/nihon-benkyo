import { JlptLevel } from "../data/tongHopLoader";

export function getJlptLevelBadgeClass(level: JlptLevel): string {
  if (level === "N5") {
    return "bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800";
  }
  if (level === "N4") {
    return "bg-indigo-100 dark:bg-indigo-950/70 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800";
  }
  return "bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800";
}
