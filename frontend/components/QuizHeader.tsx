import { IconLogout } from "@tabler/icons-react";

interface QuizHeaderProps {
  title?: string;
  onLeave?: () => void;
}

export function QuizHeader({ title, onLeave }: QuizHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
          Live Session
        </p>
        <h1 className="flex items-center gap-2 text-2xl font-black tracking-tight text-foreground">
          {title}
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-xs font-bold text-green-700 uppercase">
              Live
            </span>
          </span>
        </h1>
      </div>
      {onLeave && (
        <button
          type="button"
          onClick={onLeave}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-bold text-muted-foreground shadow-sm transition-all hover:border-destructive/50 hover:text-destructive"
        >
          <IconLogout className="size-4" />
          Keluar
        </button>
      )}
    </div>
  );
}
