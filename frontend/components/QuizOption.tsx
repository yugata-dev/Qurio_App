import { IconCircleCheckFilled } from "@tabler/icons-react";

interface QuizOptionProps {
  letter: string;
  label: string;
  isActive: boolean;
  onSelect: () => void;
}

export function QuizOption({ letter, label, isActive, onSelect }: QuizOptionProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex w-full items-center gap-4 rounded-lg border-2 p-4 text-left transition-all ${isActive ? "border-primary bg-primary/10 shadow-sm" : "border-border bg-card text-foreground hover:border-muted-foreground/30 hover:bg-muted/30"}`}
    >
      <div
        className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center font-black text-sm ${isActive ? "bg-primary text-primary-foreground" : "bg-muted text-neutral-600"}`}
      >
        {letter}
      </div>
      <span
        className={`flex-1 text-sm font-medium ${isActive ? "text-foreground" : "text-muted-foreground"}`}
      >
        {label}
      </span>
      {isActive && <IconCircleCheckFilled className="size-5 text-primary" />}
    </button>
  );
}
