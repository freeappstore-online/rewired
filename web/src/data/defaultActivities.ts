import type { ActivityItem } from "../types/habit";

export const DEFAULT_ACTIVITIES: ActivityItem[] = [
  { 
    id: "box-breathing", 
    name: "5-Min Box Breathing", 
    icon: "🫁", 
    hint: "Breathe in deeply for 4s... Hold for 4s... Breathe out for 4s...", 
    duration: 300 
    },
  { 
    id: "focus-reset", 
    name: "5-Min Focus Reset", 
    icon: "🧘", 
    hint: "Close your eyes. Focus strictly on your present physical touchpoints.", 
    duration: 300 
    },
  { 
    id: "push-ups", 
    name: "30 Fast Push-Ups", 
    icon: "💪", 
    hint: "Drop down right now and crank out reps until the clock strikes zero!", 
    duration: 300 
    },
  { 
    id: "plank", 
    name: "60-Second Plank", 
    icon: "⏳", 
    hint: "Lock your core tight, keep a flat spine, and hold your ground!", 
    duration: 60 
    },
  { 
    id: "cold-water", 
    name: "Chug a Cold Glass of Water", 
    icon: "💧", 
    hint: "Walk to the kitchen, pour an ice-cold glass, and drink the whole thing slowly.", 
    duration: 120 
    },
  { 
    id: "gratitude", 
    name: "Write 3 Gratitude Points", 
    icon: "📝", 
    hint: "Name 3 things you are grateful for right now to shift your mindset.", 
    duration: 300 
    },
]; 