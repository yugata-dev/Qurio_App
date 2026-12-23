import type { IconClock } from "@tabler/icons-react";

interface QuizNoticeProps {
  Icon: typeof IconClock;
  title: string;
  text: string;
  tone?: "zinc" | "green";
}

export function QuizNotice({ Icon, title, text, tone = "zinc" }: QuizNoticeProps) {
  const bubble =
    tone === "green"
      ? "bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-300"
      : "bg-muted text-muted-foreground";
  return (
    <div className="rounded-xl border border-border bg-card p-10 text-center shadow-sm">
      <div
        className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl ${bubble}`}
      >
        <Icon className="size-7" />
      </div>
      <h3 className="font-bold text-foreground">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
    </div>
  );
}
