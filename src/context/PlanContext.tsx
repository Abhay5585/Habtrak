import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth, DEMO_USER_ID } from "./AuthContext";
import { supabase } from "@/integrations/supabase/client";
import type { Plan, DayCompletion } from "@/types/plan";
import { formatDate } from "@/types/plan";

const DEMO_PLAN_KEY = "habitflow_demo_plan";
const DEMO_COMPLETIONS_KEY = "habitflow_demo_completions";

interface PlanContextType {
  plan: Plan | null;
  completions: Record<string, DayCompletion>;
  loading: boolean;
  savePlan: (plan: Plan) => Promise<void>;
  clearPlan: () => Promise<void>;
  toggleHabitCompletion: (date: string, habitId: string) => Promise<void>;
  toggleExerciseCompletion: (date: string, exerciseId: string) => Promise<void>;
  isHabitCompleted: (date: string, habitId: string) => boolean;
  isExerciseCompleted: (date: string, exerciseId: string) => boolean;
  getCompletionForDate: (date: string) => DayCompletion;
}

const PlanContext = createContext<PlanContextType | undefined>(undefined);

export function PlanProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const isDemo = user?.id === DEMO_USER_ID;
  const [plan, setPlan] = useState<Plan | null>(null);
  const [completions, setCompletions] = useState<Record<string, DayCompletion>>({});
  const [loading, setLoading] = useState(true);

  const loadPlan = useCallback(async () => {
    if (!user) { setPlan(null); setCompletions({}); setLoading(false); return; }

    if (isDemo) {
      const storedPlan = localStorage.getItem(DEMO_PLAN_KEY);
      const storedCompletions = localStorage.getItem(DEMO_COMPLETIONS_KEY);
      if (storedPlan) setPlan(JSON.parse(storedPlan));
      if (storedCompletions) setCompletions(JSON.parse(storedCompletions));
      setLoading(false);
      return;
    }

    try {
      const { data: planData } = await supabase
        .from("plans")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (planData) {
        setPlan({
          id: planData.id,
          goalText: planData.goal_text,
          totalWeeks: planData.total_weeks,
          habits: planData.habits as any,
          exercises: planData.exercises as any,
          createdAt: planData.created_at,
          startDate: planData.start_date,
        });
      } else {
        setPlan(null);
      }

      const { data: compData } = await supabase
        .from("completions")
        .select("*")
        .eq("user_id", user.id);

      if (compData) {
        const map: Record<string, DayCompletion> = {};
        compData.forEach((c: any) => {
          map[c.date] = {
            date: c.date,
            habitIds: c.habit_ids || [],
            exerciseIds: c.exercise_ids || [],
          };
        });
        setCompletions(map);
      }
    } catch (e) {
      console.error("Error loading plan:", e);
    } finally {
      setLoading(false);
    }
  }, [user, isDemo]);

  useEffect(() => { loadPlan(); }, [loadPlan]);

  const savePlan = async (newPlan: Plan) => {
    if (!user) return;

    if (isDemo) {
      const saved = { ...newPlan, id: "demo-plan-" + Date.now(), createdAt: new Date().toISOString() };
      localStorage.setItem(DEMO_PLAN_KEY, JSON.stringify(saved));
      setPlan(saved);
      return;
    }

    const { data, error } = await supabase.from("plans").insert({
      user_id: user.id,
      goal_text: newPlan.goalText,
      total_weeks: newPlan.totalWeeks,
      habits: newPlan.habits as any,
      exercises: newPlan.exercises as any,
      start_date: newPlan.startDate,
    }).select().single();
    if (error) throw error;
    setPlan({ ...newPlan, id: data.id, createdAt: data.created_at });
  };

  const clearPlan = async () => {
    if (!user) return;

    if (isDemo) {
      localStorage.removeItem(DEMO_PLAN_KEY);
      localStorage.removeItem(DEMO_COMPLETIONS_KEY);
      setPlan(null);
      setCompletions({});
      return;
    }

    if (!plan?.id) return;
    await supabase.from("plans").delete().eq("id", plan.id);
    await supabase.from("completions").delete().eq("user_id", user.id);
    setPlan(null);
    setCompletions({});
  };

  const updateCompletion = async (date: string, habitIds: string[], exerciseIds: string[]) => {
    if (!user) return;
    const newCompletions = {
      ...completions,
      [date]: { date, habitIds, exerciseIds },
    };
    setCompletions(newCompletions);

    if (isDemo) {
      localStorage.setItem(DEMO_COMPLETIONS_KEY, JSON.stringify(newCompletions));
      return;
    }

    const existing = completions[date];
    if (existing) {
      await supabase.from("completions")
        .update({ habit_ids: habitIds as any, exercise_ids: exerciseIds as any })
        .eq("user_id", user.id)
        .eq("date", date);
    } else {
      await supabase.from("completions").insert({
        user_id: user.id,
        date,
        habit_ids: habitIds as any,
        exercise_ids: exerciseIds as any,
      });
    }
  };

  const toggleHabitCompletion = async (date: string, habitId: string) => {
    const current = completions[date] || { date, habitIds: [], exerciseIds: [] };
    const newIds = current.habitIds.includes(habitId)
      ? current.habitIds.filter(id => id !== habitId)
      : [...current.habitIds, habitId];
    await updateCompletion(date, newIds, current.exerciseIds);
  };

  const toggleExerciseCompletion = async (date: string, exerciseId: string) => {
    const current = completions[date] || { date, habitIds: [], exerciseIds: [] };
    const newIds = current.exerciseIds.includes(exerciseId)
      ? current.exerciseIds.filter(id => id !== exerciseId)
      : [...current.exerciseIds, exerciseId];
    await updateCompletion(date, current.habitIds, newIds);
  };

  const isHabitCompleted = (date: string, habitId: string) =>
    completions[date]?.habitIds?.includes(habitId) ?? false;

  const isExerciseCompleted = (date: string, exerciseId: string) =>
    completions[date]?.exerciseIds?.includes(exerciseId) ?? false;

  const getCompletionForDate = (date: string): DayCompletion =>
    completions[date] || { date, habitIds: [], exerciseIds: [] };

  return (
    <PlanContext.Provider value={{
      plan, completions, loading, savePlan, clearPlan,
      toggleHabitCompletion, toggleExerciseCompletion,
      isHabitCompleted, isExerciseCompleted, getCompletionForDate,
    }}>
      {children}
    </PlanContext.Provider>
  );
}

export function usePlan() {
  const ctx = useContext(PlanContext);
  if (!ctx) throw new Error("usePlan must be used within PlanProvider");
  return ctx;
}
