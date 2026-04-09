import { useAuth } from "@/context/AuthContext";
import { usePlan } from "@/context/PlanContext";
import { useNavigate } from "react-router-dom";
import { LogOut, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const { user, signOut } = useAuth();
  const { plan, clearPlan } = usePlan();
  const navigate = useNavigate();

  const handleResetPlan = async () => {
    if (!confirm("Are you sure you want to reset your plan? This cannot be undone.")) return;
    await clearPlan();
    toast.success("Plan reset successfully");
  };

  return (
    <div className="px-4 pb-28 md:pb-8 pt-6 max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Settings</h1>

      {/* Profile */}
      {user && (
        <div className="card-surface p-4 flex items-center gap-4">
          {user.user_metadata?.avatar_url ? (
            <img src={user.user_metadata.avatar_url} className="w-14 h-14 rounded-full" alt="" />
          ) : (
            <div className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center text-xl font-bold text-secondary-foreground">
              {(user.user_metadata?.full_name || user.email || "U")[0].toUpperCase()}
            </div>
          )}
          <div>
            <p className="font-semibold text-foreground">{user.user_metadata?.full_name || "User"}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>
      )}

      {/* Plan actions */}
      <div className="space-y-2">
        <button
          onClick={() => navigate("/new-plan")}
          className="w-full card-surface p-4 flex items-center gap-3 text-left hover:shadow-card-hover transition-shadow"
        >
          <Plus className="w-5 h-5 text-primary" />
          <span className="font-medium text-foreground">Create New Plan</span>
        </button>

        {plan && (
          <button
            onClick={handleResetPlan}
            className="w-full card-surface p-4 flex items-center gap-3 text-left hover:shadow-card-hover transition-shadow"
          >
            <Trash2 className="w-5 h-5 text-destructive" />
            <span className="font-medium text-destructive">Reset Plan</span>
          </button>
        )}
      </div>

      {/* Sign Out */}
      <button
        onClick={signOut}
        className="w-full card-surface p-4 flex items-center gap-3 text-left hover:shadow-card-hover transition-shadow"
      >
        <LogOut className="w-5 h-5 text-muted-foreground" />
        <span className="font-medium text-foreground">Sign Out</span>
      </button>
    </div>
  );
}
