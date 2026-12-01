export interface ActivityItem {
  id: string;
  name: string;
  icon: string;
  hint: string;
  duration: number;
  isCustom?: boolean;
}

export interface VictoryLog {
  type: string;
  icon: string;
  timestamp: string;
  notes: string;
}