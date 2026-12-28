export type ExerciseCategory = "breathing" | "physical" | "mental";

export interface ActivityItem {
  id: string;
  name: string;
  icon: string;
  hint: string;
  duration: number;
  category?: ExerciseCategory;
  isPublicFriendly?: boolean;
  isCustom?: boolean;
}

export interface VictoryLog {
  type: string;
  icon: string;
  timestamp: string;
  notes: string;
  duration?: number;
  trigger?: string;
}
