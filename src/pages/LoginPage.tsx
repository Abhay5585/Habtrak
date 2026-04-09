import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Activity, Dumbbell, Flame, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function LoginPage() {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, signInAsDemo } = useAuth();
  const [mode, setMode] = useState<"options" | "signin" | "signup">("options");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setLoading(true);
    const { error } = await signInWithEmail(email, password);
    setLoading(false);
    if (error) toast.error(error);
  };

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setLoading(true);
    const { error } = await signUpWithEmail(email, password);
    setLoading(false);
    if (error) {
      toast.error(error);
    } else {
      toast.success("Account created! Check your email to confirm, then sign in.");
      setMode("signin");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6">
      <div className="flex flex-col items-center gap-6 max-w-sm w-full animate-fade-in-up">

        {/* Logo */}
        <div className="w-20 h-20 rounded-3xl bg-accent flex items-center justify-center shadow-glow">
          <Activity className="w-10 h-10 text-accent-foreground" />
        </div>

        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">HabitFlow</h1>
          <p className="text-muted-foreground text-base">AI-powered habits & fitness tracking</p>
        </div>

        {/* Feature pills */}
        <div className="flex gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground text-sm font-medium">
            <Dumbbell className="w-3.5 h-3.5" /> Workouts
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground text-sm font-medium">
            <Flame className="w-3.5 h-3.5 text-streak" /> Streaks
          </div>
        </div>

        {mode === "options" && (
          <div className="w-full space-y-3 mt-2">

            {/* Google Sign In */}
            <button
              onClick={signInWithGoogle}
              className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-2xl bg-foreground text-background font-semibold text-base hover:opacity-90 active:scale-[0.98] transition-all"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </button>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground">or</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            {/* Email Sign In */}
            <button
              onClick={() => setMode("signin")}
              className="w-full px-6 py-3.5 rounded-2xl border border-border text-foreground font-semibold text-base hover:bg-secondary active:scale-[0.98] transition-all"
            >
              Sign in with Email
            </button>

            <p className="text-center text-sm text-muted-foreground">
              No account?{" "}
              <button
                onClick={() => setMode("signup")}
                className="text-primary font-medium underline underline-offset-2"
              >
                Sign up free
              </button>
            </p>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground">or</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            {/* Demo Mode */}
            <button
              onClick={signInAsDemo}
              className="w-full px-6 py-3 rounded-2xl bg-secondary text-secondary-foreground font-medium text-sm hover:bg-secondary/80 active:scale-[0.98] transition-all"
            >
              🚀 Try Demo — no account needed
            </button>
          </div>
        )}

        {(mode === "signin" || mode === "signup") && (
          <form
            onSubmit={mode === "signin" ? handleEmailSignIn : handleEmailSignUp}
            className="w-full space-y-3 mt-2"
          >
            <h2 className="text-lg font-semibold text-foreground text-center">
              {mode === "signin" ? "Welcome back" : "Create your account"}
            </h2>

            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoFocus
              className="w-full px-4 py-3 rounded-2xl bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm"
            />
            <input
              type="password"
              placeholder={mode === "signup" ? "Password (min 8 characters)" : "Password"}
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={mode === "signup" ? 8 : 1}
              className="w-full px-4 py-3 rounded-2xl bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-foreground text-background font-semibold text-base hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === "signin" ? "Sign In" : "Create Account"}
            </button>

            <p className="text-center text-sm text-muted-foreground">
              {mode === "signin" ? "No account? " : "Already have one? "}
              <button
                type="button"
                onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
                className="text-primary font-medium underline underline-offset-2"
              >
                {mode === "signin" ? "Sign up free" : "Sign in"}
              </button>
            </p>

            <button
              type="button"
              onClick={() => { setMode("options"); setEmail(""); setPassword(""); }}
              className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors pt-1"
            >
              ← Back to all options
            </button>
          </form>
        )}

        <p className="text-xs text-muted-foreground text-center">
          Your data is private and synced securely
        </p>
      </div>
    </div>
  );
}
