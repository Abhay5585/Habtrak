import { usePlan } from "@/context/PlanContext";
import { formatDate, getDayOfWeek, getTimeOfDay, getWeekNumber, getDayNumber, CATEGORY_ICONS } from "@/types/plan";
import ProgressRing from "@/components/ProgressRing";
import TaskCheckbox from "@/components/TaskCheckbox";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";

export default function TodayPage() {
  const { plan, toggleHabitCompletion, toggleExerciseCompletion, isHabitCompleted, isExerciseCompleted } = usePlan();
  const navigate = useNavigate();
  const today = new Date();
  const dateStr = formatDate(today);
  const dayName = getDayOfWeek(today);

  if (!plan) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-6 gap-4">
        <p className="text-muted-foreground text-center">No plan yet. Create one to get started!</p>
        <button
          onClick={() => navigate("/new-plan")}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-primary text-primary-foreground font-semibold"
        >
          <Plus className="w-5 h-5" /> Create Plan
        </button>
      </div>
    );
  }

  const todayHabits = plan.habits.filter(h => h.days.includes(dayName));
  const weekNum = getWeekNumber(plan.startDate, today);
  const todayExercises = plan.exercises.filter(e => e.dayOfWeek === dayName && e.weekNumber === weekNum);
  const totalTasks = todayHabits.length + todayExercises.length;
  const completedTasks =
    todayHabits.filter(h => isHabitCompleted(dateStr, h.id)).length +
    todayExercises.filter(e => isExerciseCompleted(dateStr, e.id)).length;
  const percentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  const dayNum = getDayNumber(plan.startDate, today);

  // Group habits by time of day
  const grouped: Record<string, typeof todayHabits> = { Morning: [], Afternoon: [], Evening: [] };
  todayHabits.forEach(h => {
    const tod = getTimeOfDay(h.time);
    grouped[tod].push(h);
  });

  return (
    <div className="px-4 pb-28 md:pb-8 pt-6 max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <p className="text-sm font-medium text-muted-foreground">
          Week {weekNum} · Day {dayNum} of {plan.totalWeeks * 7}
        </p>
        <h1 className="text-2xl font-bold text-foreground">
          {today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </h1>
      </div>

      {/* Progress Ring */}
      <div className="flex justify-center">
        <ProgressRing percentage={percentage} />
      </div>

      {/* Habits by time of day */}
      {(["Morning", "Afternoon", "Evening"] as const).map(tod => {
        const items = grouped[tod];
        if (items.length === 0) return null;
        return (
          <div key={tod} className="space-y-3 animate-fade-in-up">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              {tod === "Morning" ? "🌅" : tod === "Afternoon" ? "☀️" : "🌙"} {tod}
            </h2>
            <div className="space-y-2">
              {items.map(h => (
                <TaskCheckbox
                  key={h.id}
                  checked={isHabitCompleted(dateStr, h.id)}
                  onToggle={() => toggleHabitCompletion(dateStr, h.id)}
                  label={h.name}
                  subtitle={h.time}
                  icon={CATEGORY_ICONS[h.category] || CATEGORY_ICONS.default}
                />
              ))}
            </div>
          </div>
        );
      })}

      {/* Exercises */}
      {todayExercises.length > 0 && (
        <div className="space-y-3 animate-fade-in-up">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">💪 Exercises</h2>
          <div className="space-y-2">
            {todayExercises.map(e => (
              <TaskCheckbox
                key={e.id}
                checked={isExerciseCompleted(dateStr, e.id)}
                onToggle={() => toggleExerciseCompletion(dateStr, e.id)}
                label={e.name}
                subtitle={e.sets ? `${e.sets} × ${e.reps || e.duration}` : e.duration || ""}
                icon="🏋️"
              />
            ))}
          </div>
        </div>
      )}

      {totalTasks === 0 && (
        <p className="text-center text-muted-foreground py-8">No tasks scheduled for today. Enjoy your rest day! 🎉</p>
      )}
    </div>
  );
}
