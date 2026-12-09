"use client";

import Link from "next/link";
import { useState } from "react";
import { AppIcon } from "../../../components/app-icon";
import DisciplineGrid from "./discipline-grid";

const topicItems = [
  { title: "Introdução às funções quadráticas", detail: "Texto · 8 min", status: "Concluído" },
  { title: "O vértice e a concavidade da parábola", detail: "Videoaula · 12 min", status: "Continuar" },
  { title: "Resumo: raízes, vértice e gráfico", detail: "PDF · 4 páginas", status: "Abrir material" },
  { title: "Prática: Funções do 2º grau", detail: "10 questões publicadas", status: "Praticar" },
];

export default function StudentDiscipline() {
  const [disciplineFilter, setDisciplineFilter] = useState<"mine" | "active">("mine");
  const [view, setView] = useState<"content" | "progress">("content");
  const [search, setSearch] = useState("");

  return (
    <div className="student-discipline-page min-w-0 flex-1 overflow-auto">
        <main className="min-w-0 px-8 py-[31px] [scrollbar-width:thin] max-[1100px]:px-6 max-[760px]:px-4 max-[760px]:py-[22px] max-[640px]:px-3 max-[640px]:py-4">
          <div className="w-full space-y-6">
            <header className="space-y-1">
              <h1 className="text-3xl font-extrabold tracking-tight max-[640px]:text-2xl">Seu conhecimento em movimento.</h1>
              <p className="text-sm text-[#68766c] discipline-dark:text-[var(--ax-muted)]!">Continue sua jornada nas disciplinas disponíveis no seu cadastro.</p>
            </header>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="inline-flex rounded-xl bg-[#f0f4ef] p-1 text-xs font-semibold discipline-dark:bg-[var(--ax-surface)]!" role="group" aria-label="Filtrar disciplinas">
                <button className={`cursor-pointer rounded-lg px-4 py-2 max-[400px]:px-2 ${disciplineFilter === "mine" ? "bg-white text-[#12a34a] shadow-sm discipline-dark:bg-[var(--ax-panel)]! discipline-dark:text-[var(--ax-violet-light)]!" : "text-[#68766c]"}`} type="button" aria-pressed={disciplineFilter === "mine"} onClick={() => setDisciplineFilter("mine")}>Minhas disciplinas (3)</button>
                <button className={`cursor-pointer rounded-lg px-4 py-2 max-[400px]:px-2 ${disciplineFilter === "active" ? "bg-white text-[#12a34a] shadow-sm discipline-dark:bg-[var(--ax-panel)]! discipline-dark:text-[var(--ax-violet-light)]!" : "text-[#68766c]"}`} type="button" aria-pressed={disciplineFilter === "active"} onClick={() => setDisciplineFilter("active")}>Em andamento (3)</button>
              </div>
              <span className="text-xs text-[#748078] discipline-dark:text-[var(--ax-muted)]!">2º semestre de 2026 · Cadastro ativo</span>
            </div>

            <label className="relative block w-full">
              <span className="absolute inset-y-0 left-4 flex items-center text-[#68766c]" aria-hidden="true"><AppIcon name="search" className="size-4" /></span>
              <input className="w-full rounded-2xl border border-[#e0e8df] bg-[#f8faf7] py-3 pl-11 pr-4 text-xs text-[#19241c] placeholder:text-[#9ca3af] focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 discipline-dark:border-[var(--ax-border)]! discipline-dark:bg-[var(--ax-input)]! discipline-dark:text-[var(--ax-text)]!" type="search" placeholder="Buscar nas minhas disciplinas..." aria-label="Buscar nas minhas disciplinas" value={search} onChange={(event) => setSearch(event.target.value)} />
            </label>

            <div className="grid grid-cols-1 gap-5 pt-2 sm:grid-cols-2 lg:grid-cols-3">
              <DisciplineGrid search={search} />
            </div>

            <div className="grid grid-cols-1 items-start gap-6 pt-4 lg:grid-cols-3">
              <section className="min-w-0 space-y-6 rounded-2xl border border-[#e0e8df] bg-white p-6 shadow-sm lg:col-span-2 discipline-dark:border-[var(--ax-border)]! discipline-dark:bg-[var(--ax-panel)]!">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-xl font-bold">Continue de onde parou</h2>
                    <p className="mt-1 break-words text-xs text-[#536259] discipline-dark:text-[var(--ax-muted)]!">Matemática / Funções do 2º grau · Prof. Helena Lima</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-semibold text-[#078337] discipline-dark:bg-[var(--ax-violet-soft)]! discipline-dark:text-[var(--ax-violet-light)]!">Em andamento</span>
                </div>
                <div className="inline-flex rounded-xl bg-[#f0f4ef] p-1 text-xs font-semibold discipline-dark:bg-[var(--ax-surface)]!" role="group" aria-label="Visualizar conteúdo ou progresso">
                  <button className={`cursor-pointer rounded-lg px-4 py-1.5 ${view === "content" ? "bg-white text-[#12a34a] shadow-sm discipline-dark:bg-[var(--ax-panel)]! discipline-dark:text-[var(--ax-violet-light)]!" : "text-[#68766c]"}`} type="button" aria-pressed={view === "content"} onClick={() => setView("content")}>Conteúdo do tópico</button>
                  <button className={`cursor-pointer rounded-lg px-4 py-1.5 ${view === "progress" ? "bg-white text-[#12a34a] shadow-sm discipline-dark:bg-[var(--ax-panel)]! discipline-dark:text-[var(--ax-violet-light)]!" : "text-[#68766c]"}`} type="button" aria-pressed={view === "progress"} onClick={() => setView("progress")}>Meu progresso</button>
                </div>
                {view === "content" ? (
                  <div className="divide-y divide-[#e0e8df] text-xs discipline-dark:divide-[var(--ax-border)]!">
                    {topicItems.map(({ title, detail, status }, index) => (
                      <div className="flex items-center justify-between gap-4 py-4" key={title}>
                        <div className="flex min-w-0 items-center gap-3">
                          <AppIcon name={index === 0 ? "check" : index === 1 ? "play" : index === 2 ? "file-text" : "grid"} className="size-6 shrink-0 text-[#12a34a]" />
                          <div className="min-w-0"><h3 className="truncate text-sm font-bold">{title}</h3><p className="mt-0.5 text-[#748078] discipline-dark:text-[var(--ax-muted)]!">{detail}</p></div>
                        </div>
                        <button className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-bold text-[#12a34a] hover:text-[#078337] discipline-dark:text-[var(--ax-violet-light)]!" type="button">{status}<AppIcon name="arrow-right" className="size-3.5" /></button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid gap-4 rounded-xl bg-[#f7faf7] p-5 text-sm discipline-dark:bg-[var(--ax-surface)]!">
                    <div className="flex justify-between"><span>Tópicos concluídos</span><strong>6 de 8</strong></div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#e5ece5]"><div className="h-full w-3/4 rounded-full bg-[#12a34a]" /></div>
                    <p className="text-xs text-[#68766c] discipline-dark:text-[var(--ax-muted)]!">Você concluiu 75% desta disciplina. Continue estudando para avançar.</p>
                  </div>
                )}
                <p className="border-t border-[#e0e8df] pt-4 text-[11px] text-[#748078] discipline-dark:border-[var(--ax-border)]! discipline-dark:text-[var(--ax-muted)]!">Conteúdo disponível no seu cadastro · Sem acesso a rascunhos docentes</p>
              </section>

              <aside className="min-w-0 space-y-6">
                <section className="space-y-4 rounded-2xl border border-[#d3f5df] bg-[#e8faf0] p-6 discipline-dark:border-[var(--ax-border)]! discipline-dark:bg-[var(--ax-violet-soft)]!">
                  <div className="flex items-center gap-2 text-[#078337] discipline-dark:text-[var(--ax-violet-light)]!"><AppIcon name="clock" className="size-4" /><h3 className="text-base font-semibold">Hora de avançar</h3></div>
                  <p className="text-xs leading-relaxed text-[#536259] discipline-dark:text-[var(--ax-muted)]!">Registre uma sessão em Matemática e acompanhe seu tempo de estudo.</p>
                  <div className="py-0.5 text-3xl font-extrabold tracking-tight">00:00</div>
                  <Link className="inline-flex items-center gap-2.5 rounded-[13px] bg-[#12a34a] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#078337] discipline-dark:bg-[var(--ax-violet)]!" href="/student/focus"><AppIcon name="play" className="size-4" />Iniciar sessão de estudo</Link>
                  <p className="pt-0.5 text-[10px] text-[#68766c] discipline-dark:text-[var(--ax-muted)]!">+10 XP a cada 10 min · Até 40 XP por sessão</p>
                </section>
                <section className="space-y-5 rounded-2xl border border-[#e0e8df] bg-white p-6 shadow-sm discipline-dark:border-[var(--ax-border)]! discipline-dark:bg-[var(--ax-panel)]!">
                  <h3 className="text-base font-semibold">Suas sessões recentes</h3>
                  <div className="divide-y divide-[#e0e8df] text-xs discipline-dark:divide-[var(--ax-border)]!">
                    <div className="pb-5"><p>Matemática · 50 min · Hoje, 10:20</p><span className="mt-3 block text-[11px] text-amber-500">+40 XP conquistados</span></div>
                    <div className="pt-5 text-[#68766c] discipline-dark:text-[var(--ax-muted)]!"><p>Biologia · 30 min · Ontem, 16:00</p></div>
                  </div>
                </section>
              </aside>
            </div>
            <footer className="pb-6 pt-4 text-xs text-[#748078] discipline-dark:text-[var(--ax-muted)]!">Exibindo somente disciplinas vinculadas ao seu cadastro · Atualizado em 03 out., às 14:30</footer>
          </div>
        </main>
    </div>
  );
}
