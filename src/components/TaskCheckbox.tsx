import { Check } from "lucide-react";
import { useState } from "react";

interface TaskCheckboxProps {
  checked: boolean;
  onToggle: () => void;
  label: string;
  subtitle?: string;
  icon?: string;
  disabled?: boolean;
}

export default function TaskCheckbox({ checked, onToggle, label, subtitle, icon, disabled }: TaskCheckboxProps) {
  const [animating, setAnimating] = useState(false);

  const handleClick = () => {
    if (disabled) return;
    if (!checked) {
      setAnimating(true);
      setTimeout(() => setAnimating(false), 400);
    }
    onToggle();
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-200 text-left ${
        checked ? "bg-accent/5" : "bg-card hover:bg-secondary/50"
      } shadow-card`}
    >
      <div
        className={`w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
          checked
            ? "bg-accent border-accent"
            : "border-muted-foreground/30"
        } ${animating ? "scale-125" : "scale-100"}`}
      >
        {checked && <Check className="w-4 h-4 text-accent-foreground" strokeWidth={3} />}
      </div>

      <div className="flex-1 min-w-0">
        <p className={`font-medium transition-all ${checked ? "line-through text-muted-foreground" : "text-foreground"}`}>
          {icon && <span className="mr-2">{icon}</span>}
          {label}
        </p>
        {subtitle && (
          <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>
        )}
      </div>
    </button>
  );
}
