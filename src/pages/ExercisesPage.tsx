import { useState } from "react";
import { usePlan } from "@/context/PlanContext";
import { formatDate, getDayOfWeek, getWeekNumber } from "@/types/plan";
import TaskCheckbox from "@/components/TaskCheckbox";

export default function ExercisesPage() {
  const { plan, toggleExerciseCompletion, isExerciseCompleted } = usePlan();
  const today = new Date();
  const dateStr = formatDate(today);
  const dayName = getDayOfWeek(today);
  const currentWeek = plan ? getWeekNumber(plan.startDate, today) : 1;
  const [selectedWeek, setSelectedWeek] = useState(currentWeek);

  if (!plan || plan.exercises.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[70vh] px-6">
        <p className="text-muted-foreground">No exercises in your plan yet.</p>
      </div>
    );
  }

  const todayExercises = plan.exercises.filter(
    e => e.dayOfWeek === dayName && e.weekNumber === currentWeek
  );

  const weekExercises = plan.exercises.filter(e => e.weekNumber === selectedWeek);
  const weeksByDay: Record<string, typeof weekExercises> = {};
  weekExercises.forEach(e => {
    if (!weeksByDay[e.dayOfWeek]) weeksByDay[e.dayOfWeek] = [];
    weeksByDay[e.dayOfWeek].push(e);
  });

  const weeks = Array.from(new Set(plan.exercises.map(e => e.weekNumber))).sort();

  return (
    <div className="px-4 pb-28 md:pb-8 pt-6 max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Exercises</h1>

      {/* Today's exercises */}
      {todayExercises.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Today</h2>
          <div className="space-y-2">
            {todayExercises.map(e => (
              <TaskCheckbox
                key={e.id}
                checked={isExerciseCompleted(dateStr, e.id)}
                onToggle={() => toggleExerciseCompletion(dateStr, e.id)}
                label={e.name}
                subtitle={`${e.sets ? `${e.sets} × ${e.reps || e.duration}` : e.duration || ""} ${e.muscleGroup ? `· ${e.muscleGroup}` : ""}`}
                icon="🏋️"
              />
            ))}
          </div>
        </div>
      )}

      {/* Week selector */}
      {weeks.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {weeks.map(w => (
            <button
              key={w}
              onClick={() => setSelectedWeek(w)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                selectedWeek === w
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground"
              }`}
            >
              Week {w}
            </button>
          ))}
        </div>
      )}

      {/* Week breakdown */}
      <div className="space-y-4">
        {Object.entries(weeksByDay).map(([day, exercises]) => (
          <div key={day} className="space-y-2 animate-fade-in-up">
            <h3 className="text-sm font-semibold text-muted-foreground">{day}</h3>
            {exercises.map(e => (
              <div key={e.id} className="card-surface p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">{e.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {e.sets ? `${e.sets} × ${e.reps || e.duration}` : e.duration || ""}
                    {e.muscleGroup && ` · ${e.muscleGroup}`}
                  </p>
                </div>
                {e.muscleGroup && (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium">
                    {e.muscleGroup}
                  </span>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
