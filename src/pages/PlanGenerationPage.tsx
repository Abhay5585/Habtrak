import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePlan } from "@/context/PlanContext";
import { supabase } from "@/integrations/supabase/client";
import type { Plan } from "@/types/plan";
import { formatDate } from "@/types/plan";
import { Sparkles, ClipboardPaste, Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export default function PlanGenerationPage() {
  const [mode, setMode] = useState<"goal" | "paste" | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const { savePlan } = usePlan();
  const navigate = useNavigate();

  const generatePlan = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const systemPrompt = mode === "goal"
        ? `You are a fitness and wellness planning AI. The user will give you a goal. Generate a structured JSON plan with this exact format:
{
  "totalWeeks": number,
  "habits": [{ "id": "h1", "name": string, "time": "HH:MM", "category": string, "days": ["Monday",...] }],
  "exercises": [{ "id": "e1", "name": string, "sets": number, "reps": string, "duration": string, "dayOfWeek": string, "weekNumber": number, "muscleGroup": string }]
}
Categories: sleep, hydration, walk, meditation, nutrition, reading, exercise, stretching.
Return ONLY the JSON, no markdown.`
        : `You are a plan parser AI. The user will paste a fitness/wellness plan as text. Extract and return a structured JSON with this exact format:
{
  "totalWeeks": number,
  "habits": [{ "id": "h1", "name": string, "time": "HH:MM", "category": string, "days": ["Monday",...] }],
  "exercises": [{ "id": "e1", "name": string, "sets": number, "reps": string, "duration": string, "dayOfWeek": string, "weekNumber": number, "muscleGroup": string }]
}
If info is missing, infer reasonable defaults. Return ONLY the JSON, no markdown.`;

      let parsed: any;

      const res = await supabase.functions.invoke("generate-plan", {
        body: { prompt: input, systemPrompt },
      });

      if (res.error) {
        // Fallback: generate a sample plan from the goal text when edge function is unavailable
        parsed = generateFallbackPlan(input, mode);
      } else {
        parsed = res.data;
        if (typeof parsed === "string") {
          const jsonMatch = parsed.match(/\{[\s\S]*\}/);
          if (jsonMatch) parsed = JSON.parse(jsonMatch[0]);
          else throw new Error("Could not parse AI response");
        }
      }

      const plan: Plan = {
        goalText: mode === "goal" ? input : (parsed.goalText || "Parsed from pasted plan"),
        totalWeeks: parsed.totalWeeks || 4,
        habits: parsed.habits || [],
        exercises: parsed.exercises || [],
        createdAt: new Date().toISOString(),
        startDate: formatDate(new Date()),
      };

      await savePlan(plan);
      toast.success("Plan created successfully!");
      navigate("/");
    } catch (e: any) {
      console.error(e);
      toast.error(e.message || "Failed to generate plan");
    } finally {
      setLoading(false);
    }
  };

  if (!mode) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] px-6 gap-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-foreground">Create Your Plan</h1>
          <p className="text-muted-foreground">Choose how to get started</p>
        </div>

        <div className="flex flex-col gap-4 w-full max-w-sm">
          <button
            onClick={() => setMode("goal")}
            className="card-surface p-6 flex items-start gap-4 hover:shadow-card-hover transition-shadow text-left"
          >
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Type a Goal</h3>
              <p className="text-sm text-muted-foreground mt-1">
                e.g. "Lose 5 kg in 4 weeks" — AI builds your plan
              </p>
            </div>
          </button>

          <button
            onClick={() => setMode("paste")}
            className="card-surface p-6 flex items-start gap-4 hover:shadow-card-hover transition-shadow text-left"
          >
            <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center flex-shrink-0">
              <ClipboardPaste className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Paste a Plan</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Paste an AI-generated plan and we'll parse it
              </p>
            </div>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-[80vh] px-6 py-8 max-w-lg mx-auto gap-6">
      <button onClick={() => setMode(null)} className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors self-start">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-foreground">
          {mode === "goal" ? "What's your goal?" : "Paste your plan"}
        </h1>
        <p className="text-muted-foreground text-sm">
          {mode === "goal"
            ? "Describe your fitness or wellness goal and AI will create a structured plan."
            : "Paste a plan from ChatGPT, Gemini, or any AI and we'll parse it."}
        </p>
      </div>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={mode === "goal" ? "e.g. Lose 5 kg in 4 weeks with daily habits and exercise..." : "Paste your plan here..."}
        className="w-full h-48 p-4 rounded-2xl bg-secondary text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm"
      />

      <button
        onClick={generatePlan}
        disabled={loading || !input.trim()}
        className="w-full py-3.5 rounded-2xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 disabled:opacity-50 transition-opacity"
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            {mode === "goal" ? "Generating..." : "Parsing..."}
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            {mode === "goal" ? "Generate Plan" : "Parse Plan"}
          </>
        )}
      </button>
    </div>
  );
}

function generateFallbackPlan(input: string, mode: "goal" | "paste" | null) {
  const lc = input.toLowerCase();
  const hasWeight = lc.includes("weight") || lc.includes("kg") || lc.includes("lb") || lc.includes("lose") || lc.includes("fat");
  const hasMuscle = lc.includes("muscle") || lc.includes("strength") || lc.includes("bulk") || lc.includes("gain");
  const weekMatch = input.match(/(\d+)\s*week/i);
  const totalWeeks = weekMatch ? parseInt(weekMatch[1]) : 4;

  const habits = [
    { id: "h1", name: "Drink 8 glasses of water", time: "08:00", category: "hydration", days: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"] },
    { id: "h2", name: "Morning walk (20 min)", time: "07:00", category: "walk", days: ["Monday","Wednesday","Friday","Saturday"] },
    { id: "h3", name: "Healthy breakfast", time: "08:30", category: "nutrition", days: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"] },
    { id: "h4", name: "Evening stretch", time: "20:00", category: "stretching", days: ["Monday","Tuesday","Wednesday","Thursday","Friday"] },
    { id: "h5", name: "Sleep by 10:30 PM", time: "22:30", category: "sleep", days: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"] },
  ];

  const exercises = [];
  const days = ["Monday", "Wednesday", "Friday"];
  const muscleGroups = hasMuscle
    ? [["Chest", "Triceps"], ["Back", "Biceps"], ["Legs", "Shoulders"]]
    : [["Full Body"], ["Full Body"], ["Cardio"]];

  for (let week = 1; week <= totalWeeks; week++) {
    days.forEach((day, i) => {
      if (hasMuscle) {
        exercises.push({ id: `e${week}_${i}_1`, name: "Push-ups", sets: 3, reps: "12", duration: "", dayOfWeek: day, weekNumber: week, muscleGroup: muscleGroups[i][0] });
        exercises.push({ id: `e${week}_${i}_2`, name: "Dumbbell rows", sets: 3, reps: "10", duration: "", dayOfWeek: day, weekNumber: week, muscleGroup: muscleGroups[i][1] || muscleGroups[i][0] });
        exercises.push({ id: `e${week}_${i}_3`, name: "Squats", sets: 3, reps: "15", duration: "", dayOfWeek: day, weekNumber: week, muscleGroup: "Legs" });
      } else if (hasWeight) {
        exercises.push({ id: `e${week}_${i}_1`, name: "Brisk Walk / Light Jog", sets: 0, reps: "", duration: "30 min", dayOfWeek: day, weekNumber: week, muscleGroup: "Cardio" });
        exercises.push({ id: `e${week}_${i}_2`, name: "Bodyweight Squats", sets: 3, reps: "15", duration: "", dayOfWeek: day, weekNumber: week, muscleGroup: "Legs" });
        exercises.push({ id: `e${week}_${i}_3`, name: "Plank", sets: 3, reps: "30s", duration: "", dayOfWeek: day, weekNumber: week, muscleGroup: "Core" });
      } else {
        exercises.push({ id: `e${week}_${i}_1`, name: "Jumping Jacks", sets: 0, reps: "", duration: "5 min", dayOfWeek: day, weekNumber: week, muscleGroup: "Cardio" });
        exercises.push({ id: `e${week}_${i}_2`, name: "Push-ups", sets: 3, reps: "10", duration: "", dayOfWeek: day, weekNumber: week, muscleGroup: "Chest" });
        exercises.push({ id: `e${week}_${i}_3`, name: "Lunges", sets: 3, reps: "12 each", duration: "", dayOfWeek: day, weekNumber: week, muscleGroup: "Legs" });
      }
    });
  }

  return { totalWeeks, habits, exercises };
}
