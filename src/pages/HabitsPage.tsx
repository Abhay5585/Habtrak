import { usePlan } from "@/context/PlanContext";
import { CATEGORY_ICONS, DAYS_OF_WEEK, formatDate } from "@/types/plan";
import { Flame } from "lucide-react";

export default function HabitsPage() {
  const { plan, completions, isHabitCompleted } = usePlan();

  if (!plan || plan.habits.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[70vh] px-6">
        <p className="text-muted-foreground">No habits in your plan yet.</p>
      </div>
    );
  }

  // Calculate streaks
  const getStreak = (habitId: string, days: string[]): number => {
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dayName = DAYS_OF_WEEK[d.getDay() === 0 ? 6 : d.getDay() - 1];
      if (!days.includes(dayName)) continue;
      const ds = formatDate(d);
      if (isHabitCompleted(ds, habitId)) {
        streak++;
      } else {
        if (i > 0) break; // today can still be incomplete
      }
    }
    return streak;
  };

  // Current week dates (Mon–Sun)
  const getWeekDates = (): Date[] => {
    const today = new Date();
    const dayIdx = today.getDay() === 0 ? 6 : today.getDay() - 1;
    const monday = new Date(today);
    monday.setDate(today.getDate() - dayIdx);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d;
    });
  };

  const weekDates = getWeekDates();

  return (
    <div className="px-4 pb-28 md:pb-8 pt-6 max-w-2xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold text-foreground">Habits</h1>

      {plan.habits.map(habit => {
        const streak = getStreak(habit.id, habit.days);
        const icon = CATEGORY_ICONS[habit.category] || CATEGORY_ICONS.default;

        return (
          <div key={habit.id} className="card-surface p-4 space-y-3 animate-fade-in-up">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{icon}</span>
                <div>
                  <p className="font-semibold text-foreground">{habit.name}</p>
                  <p className="text-sm text-muted-foreground">{habit.time} · {habit.category}</p>
                </div>
              </div>
              {streak > 0 && (
                <div className="flex items-center gap-1 text-streak">
                  <Flame className="w-4 h-4" />
                  <span className="text-sm font-bold">{streak}</span>
                </div>
              )}
            </div>

            {/* Week dots */}
            <div className="flex gap-2 justify-between">
              {weekDates.map((d, i) => {
                const ds = formatDate(d);
                const dayName = DAYS_OF_WEEK[i];
                const isScheduled = habit.days.includes(dayName);
                const completed = isHabitCompleted(ds, habit.id);

                return (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <span className="text-xs text-muted-foreground">{dayName.slice(0, 2)}</span>
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs transition-all ${
                        completed
                          ? "bg-accent text-accent-foreground"
                          : isScheduled
                          ? "bg-secondary text-muted-foreground"
                          : "bg-transparent"
                      }`}
                    >
                      {completed ? "✓" : isScheduled ? "·" : ""}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
