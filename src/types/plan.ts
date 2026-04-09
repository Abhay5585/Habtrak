export interface Habit {
  id: string;
  name: string;
  time: string;
  category: string;
  days: string[];
}

export interface Exercise {
  id: string;
  name: string;
  sets?: number;
  reps?: string;
  duration?: string;
  dayOfWeek: string;
  weekNumber: number;
  muscleGroup?: string;
}

export interface Plan {
  id?: string;
  goalText: string;
  totalWeeks: number;
  habits: Habit[];
  exercises: Exercise[];
  createdAt: string;
  startDate: string;
}

export interface DayCompletion {
  date: string;
  habitIds: string[];
  exerciseIds: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  photoURL?: string;
}

export type TimeOfDay = "Morning" | "Afternoon" | "Evening";

export const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const CATEGORY_ICONS: Record<string, string> = {
  sleep: "🌙",
  hydration: "💧",
  walk: "🚶",
  meditation: "🧘",
  nutrition: "🥗",
  reading: "📖",
  exercise: "💪",
  stretching: "🤸",
  default: "✅",
};

export function getTimeOfDay(time: string): TimeOfDay {
  const hour = parseInt(time.split(":")[0], 10);
  if (isNaN(hour)) return "Morning";
  if (hour < 12) return "Morning";
  if (hour < 17) return "Afternoon";
  return "Evening";
}

export function getDayOfWeek(date: Date): string {
  return DAYS_OF_WEEK[date.getDay() === 0 ? 6 : date.getDay() - 1];
}

export function getWeekNumber(startDate: string, currentDate: Date): number {
  const start = new Date(startDate);
  const diff = currentDate.getTime() - start.getTime();
  return Math.floor(diff / (7 * 24 * 60 * 60 * 1000)) + 1;
}

export function getDayNumber(startDate: string, currentDate: Date): number {
  const start = new Date(startDate);
  const diff = currentDate.getTime() - start.getTime();
  return Math.floor(diff / (24 * 60 * 60 * 1000)) + 1;
}

export function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}
