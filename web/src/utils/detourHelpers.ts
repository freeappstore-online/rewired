import type { ActivityItem } from "../types/habit";

export const TRIGGER_OPTIONS = [
  { id: "Stress", label: "😰 Stress" },
  { id: "Boredom", label: "😑 Boredom" },
  { id: "Late Night", label: "🌙 Late Night" },
  { id: "Tired", label: "😫 Tired" },
  { id: "Social", label: "👥 Social" },
  { id: "Routine Cue", label: "⚡ Routine Cue" },
];

// Maps each craving trigger to the best-suited built-in detour IDs
const TRIGGER_ACTIVITY_MAP: Record<string, string[]> = {
  Stress: ["default-13", "default-1", "default-5", "default-12", "default-15"],
  Boredom: ["default-16", "default-7", "default-10", "default-3", "default-4"],
  "Late Night": ["default-18", "default-17", "default-11", "default-1", "default-15"],
  Tired: ["default-2", "default-14", "default-8", "default-11", "default-5"],
  Social: ["default-13", "default-1", "default-9", "default-15", "default-18"],
  "Routine Cue": ["default-16", "default-17", "default-8", "default-2", "default-9"],
};

export function formatDurationBadge(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return rem ? `${mins}m ${rem}s` : `${mins}m`;
}

export function pickSmartDetour(
  eligibleActivities: ActivityItem[],
  trigger?: string,
  excludeId?: string
): ActivityItem | null {
  const withoutCurrent = excludeId
    ? eligibleActivities.filter((item) => item.id !== excludeId)
    : eligibleActivities;
  const basePool = withoutCurrent.length > 0 ? withoutCurrent : eligibleActivities;
  if (basePool.length === 0) return null;

  if (trigger && TRIGGER_ACTIVITY_MAP[trigger]) {
    const preferredIds = TRIGGER_ACTIVITY_MAP[trigger];
    const matchedPool = basePool.filter((item) => preferredIds.includes(item.id));
    if (matchedPool.length > 0) {
      return matchedPool[Math.floor(Math.random() * matchedPool.length)];
    }
  }

  return basePool[Math.floor(Math.random() * basePool.length)];
}

export function getActiveVisualCue(
  activity: ActivityItem,
  secondsLeft: number
): { label: string; scaleClass: string; isBreathing: boolean } {
  const elapsed = Math.max(0, activity.duration - secondsLeft);

  if (activity.id === "default-1") {
    // Box Breathing: 4s inhale -> 4s hold -> 4s exhale -> 4s hold
    const step = elapsed % 16;
    if (step < 4) return { label: "Inhale Slowly", scaleClass: "scale-110", isBreathing: true };
    if (step < 8) return { label: "Hold Breath", scaleClass: "scale-110", isBreathing: true };
    if (step < 12) return { label: "Exhale Slowly", scaleClass: "scale-95", isBreathing: true };
    return { label: "Hold Empty", scaleClass: "scale-95", isBreathing: true };
  }

  if (activity.id === "default-13") {
    // Physiological Sigh: 2s inhale -> 2s top-off inhale -> 6s long exhale
    const step = elapsed % 10;
    if (step < 2) return { label: "Deep Inhale", scaleClass: "scale-105", isBreathing: true };
    if (step < 4) return { label: "Top-Off Inhale", scaleClass: "scale-115", isBreathing: true };
    return { label: "Long Slow Exhale", scaleClass: "scale-95", isBreathing: true };
  }

  const ratio = activity.duration > 0 ? secondsLeft / activity.duration : 0;
  if (secondsLeft <= 5) return { label: "Final Push!", scaleClass: "scale-105", isBreathing: false };
  if (ratio <= 0.5) return { label: "Halfway There!", scaleClass: "scale-100", isBreathing: false };
  return { label: "Stay Focused", scaleClass: "scale-100", isBreathing: false };
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}
