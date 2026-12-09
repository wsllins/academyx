import { AppIcon } from "./app-icon";
import type { ReactNode } from "react";

export type DisciplineCard = {
  id: number;
  title: string;
  category: string;
  teacher: string;
  progress: number;
  completedTopics: number;
  totalTopics: number;
  focusTopic: string;
  actionText: string;
  icon: ReactNode;
};

export function CardItem({
  discipline,
  onAction,
}: {
  discipline: DisciplineCard;
  onAction?: (discipline: DisciplineCard) => void;
}) {
  return (
    <article className="flex min-w-0 w-full flex-col justify-between rounded-2xl border border-[#e0e8df] bg-white p-5 shadow-sm sm:p-6 discipline-dark:border-[var(--ax-border)]! discipline-dark:bg-[var(--ax-panel)]!">
      <div className="min-w-0">
        <div className="mb-4 flex min-w-0 items-start gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#dcfce7] text-[#12a34a] discipline-dark:bg-[var(--ax-violet-soft)]! discipline-dark:text-[var(--ax-violet-light)]!">
            {discipline.icon}
          </div>
          <div className="min-w-0 flex-1">
            <span className="block truncate text-xs font-normal text-[#68766c] discipline-dark:text-[var(--ax-muted)]!">
              {discipline.category}
            </span>
            <h3 className="break-words text-xl leading-tight font-bold text-[#19241c] sm:text-2xl discipline-dark:text-[var(--ax-text)]!">
              {discipline.title}
            </h3>
          </div>
        </div>

        <p className="mb-5 truncate text-xs text-[#68766c] discipline-dark:text-[var(--ax-muted)]!">
          {discipline.teacher}
        </p>

        <div className="mb-4 space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-[#68766c] discipline-dark:text-[var(--ax-muted)]!">
              Meu progresso
            </span>
            <span className="font-bold text-[#12a34a] discipline-dark:text-[var(--ax-violet-light)]!">
              {discipline.progress}%
            </span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-[#f0f4ef] discipline-dark:bg-[var(--ax-surface)]!"
            role="progressbar"
            aria-label={`Progresso em ${discipline.title}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={discipline.progress}
          >
            <div
              className="h-2 rounded-full bg-[#12a34a] discipline-dark:bg-[var(--ax-violet)]!"
              style={{ width: `${discipline.progress}%` }}
            />
          </div>
        </div>

        <div className="min-w-0 space-y-1 border-b border-[#e0e8df] pb-5 text-xs text-[#68766c] discipline-dark:border-[var(--ax-border)]! discipline-dark:text-[var(--ax-muted)]!">
          <p className="truncate">
            {discipline.completedTopics} de {discipline.totalTopics} tópicos
            concluídos
          </p>
          <p className="truncate text-[#536259] discipline-dark:text-[var(--ax-muted)]!">
            Em foco: <span>{discipline.focusTopic}</span>
          </p>
        </div>
      </div>

      <div className="pt-4">
        <button
          className="flex cursor-pointer items-center gap-1 text-xs font-bold text-[#12a34a] transition-colors hover:text-[#078337] discipline-dark:text-[var(--ax-violet-light)]! discipline-dark:hover:text-[var(--ax-violet)]!"
          type="button"
          onClick={() => onAction?.(discipline)}
        >
          {discipline.actionText} <AppIcon name="arrow-right" className="size-4" />
        </button>
      </div>
    </article>
  );
}
