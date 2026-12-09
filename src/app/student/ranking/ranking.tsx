"use client";

import { useEffect, useMemo, useState } from "react";
import { AppIcon } from "../../../components/app-icon";
import { getCurrentUser } from "../../../state/auth-state";

type Participant = {
  name: string;
  sessions: number;
  minutes: number;
  xp: number;
  change: number;
  isCurrentUser?: boolean;
};

const participants: Participant[] = [
  { name: "Lucas Oliveira", sessions: 28, minutes: 1470, xp: 2840, change: 2, isCurrentUser: true },
  { name: "Júlia Santos", sessions: 26, minutes: 1335, xp: 2680, change: 1 },
  { name: "Pedro Almeida", sessions: 24, minutes: 1300, xp: 2520, change: -2 },
  { name: "Beatriz Lima", sessions: 22, minutes: 1210, xp: 2410, change: 3 },
  { name: "Rafael Costa", sessions: 21, minutes: 1140, xp: 2290, change: 1 },
  { name: "Mariana Souza", sessions: 20, minutes: 1080, xp: 2180, change: 0 },
  { name: "Gabriel Ferreira", sessions: 19, minutes: 1020, xp: 2070, change: -1 },
  { name: "Isabela Rocha", sessions: 18, minutes: 960, xp: 1980, change: 2 },
  { name: "Enzo Martins", sessions: 17, minutes: 900, xp: 1890, change: -2 },
  { name: "Sofia Ribeiro", sessions: 16, minutes: 870, xp: 1810, change: 1 },
  { name: "Davi Carvalho", sessions: 16, minutes: 840, xp: 1730, change: 0 },
  { name: "Manuela Gomes", sessions: 15, minutes: 810, xp: 1660, change: 1 },
  { name: "Miguel Barbosa", sessions: 14, minutes: 780, xp: 1590, change: -1 },
  { name: "Laura Mendes", sessions: 14, minutes: 750, xp: 1530, change: 2 },
  { name: "Heitor Nunes", sessions: 13, minutes: 720, xp: 1470, change: 0 },
  { name: "Valentina Castro", sessions: 13, minutes: 690, xp: 1410, change: 1 },
  { name: "Arthur Lima", sessions: 12, minutes: 660, xp: 1350, change: -1 },
  { name: "Cecília Alves", sessions: 12, minutes: 630, xp: 1300, change: 1 },
  { name: "Bernardo Dias", sessions: 11, minutes: 600, xp: 1250, change: -2 },
  { name: "Lívia Cardoso", sessions: 11, minutes: 570, xp: 1200, change: 0 },
  { name: "Theo Araújo", sessions: 10, minutes: 540, xp: 1160, change: 1 },
  { name: "Alice Monteiro", sessions: 10, minutes: 510, xp: 1120, change: -1 },
  { name: "Samuel Moreira", sessions: 9, minutes: 480, xp: 1080, change: 0 },
  { name: "Helena Correia", sessions: 9, minutes: 450, xp: 1040, change: 1 },
  { name: "Noah Freitas", sessions: 8, minutes: 420, xp: 1000, change: -1 },
  { name: "Clara Mendes", sessions: 8, minutes: 390, xp: 960, change: 0 },
  { name: "Lorenzo Vieira", sessions: 7, minutes: 360, xp: 920, change: 1 },
  { name: "Elisa Fernandes", sessions: 7, minutes: 330, xp: 880, change: -1 },
  { name: "Benjamin Lopes", sessions: 6, minutes: 300, xp: 840, change: 0 },
  { name: "Maitê Batista", sessions: 6, minutes: 270, xp: 800, change: 1 },
  { name: "Vicente Teixeira", sessions: 5, minutes: 240, xp: 760, change: -1 },
  { name: "Aurora Machado", sessions: 4, minutes: 210, xp: 720, change: 0 },
];

const subjects = ["Geral", "Matemática", "Português", "Biologia"] as const;
type Subject = (typeof subjects)[number];
const periods = [
  { id: "semester", label: "Semestre", factor: 1, dateLabel: "2º semestre · Até 03 out. 2026" },
  { id: "month", label: "Este mês", factor: 0.42, dateLabel: "Outubro · Até 18 out. 2026" },
  { id: "week", label: "Esta semana", factor: 0.12, dateLabel: "12–18 out. 2026" },
] as const;
type PeriodId = (typeof periods)[number]["id"];
type Metric = "xp" | "minutes";

function formatNumber(number: number) {
  return Math.round(number).toLocaleString("pt-BR");
}

function formatDuration(minutes: number) {
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}min`;
}

function RuleDetails() {
  return (
    <div className="grid gap-4 text-xs leading-5">
      <p><strong className="block">Estude com constância</strong><span className="text-[#68766c]">+10 XP a cada 10 min de estudo. Limite de 40 XP por sessão.</span></p>
      <p><strong className="block">Resolva questões</strong><span className="text-[#68766c]">Fácil: 10 XP · Média: 20 XP · Difícil: 30 XP por acerto.</span></p>
      <p><strong className="block">Ajude a comunidade</strong><span className="text-[#68766c]">+15 XP por resposta útil validada por um professor.</span></p>
    </div>
  );
}

export default function StudentRanking() {
  const [selectedSubject, setSelectedSubject] = useState<Subject>("Matemática");
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodId>("semester");
  const [selectedMetric, setSelectedMetric] = useState<Metric>("xp");
  const [currentPage, setCurrentPage] = useState(0);
  const [showRules, setShowRules] = useState(false);
  const [currentName, setCurrentName] = useState("Lucas Oliveira");

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((user) => {
        if (active && user?.name) setCurrentName(user.name);
      })
      .catch(() => {
        if (active) setCurrentName("Aluno");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!showRules) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowRules(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showRules]);

  const ranking = useMemo(() => {
    const period = periods.find(({ id }) => id === selectedPeriod)!;
    return participants.map((participant, index) => {
      const subjectMetrics = [
        { xpFactor: 1, timeFactor: 1, sessionFactor: 1 },
        { xpFactor: 0.91 + ((index % 4) - 1.5) * 0.025, timeFactor: 0.91, sessionFactor: 0.88 },
        { xpFactor: 0.84 + ((index % 3) - 1) * 0.03, timeFactor: 0.84, sessionFactor: 0.78 },
      ].map(({ xpFactor, timeFactor, sessionFactor }) => ({
        xp: Math.round(participant.xp * xpFactor),
        minutes: Math.round(participant.minutes * timeFactor),
        sessions: Math.round(participant.sessions * sessionFactor),
      }));
      const metrics = selectedSubject === "Geral"
        ? subjectMetrics.reduce((total, subject) => ({
          xp: total.xp + subject.xp,
          minutes: total.minutes + subject.minutes,
          sessions: total.sessions + subject.sessions,
        }), { xp: 0, minutes: 0, sessions: 0 })
        : subjectMetrics[subjects.indexOf(selectedSubject) - 1];
      return {
        ...participant,
        name: participant.isCurrentUser ? currentName : participant.name,
        xp: Math.round(metrics.xp * period.factor),
        sessions: Math.max(1, Math.round(metrics.sessions * period.factor)),
        minutes: Math.max(15, Math.round(metrics.minutes * period.factor)),
        change: Math.round(participant.change * period.factor * (selectedSubject === "Geral" ? 3 : 1)),
      };
    }).sort((first, second) => second[selectedMetric] - first[selectedMetric] || second.xp - first.xp);
  }, [currentName, selectedMetric, selectedPeriod, selectedSubject]);

  const pageSize = 4;
  const pageCount = Math.ceil(ranking.length / pageSize);
  const pageRows = ranking.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
  const firstRank = currentPage * pageSize + 1;
  const currentUserRank = ranking.findIndex(({ isCurrentUser }) => isCurrentUser) + 1;
  const currentParticipant = ranking.find(({ isCurrentUser }) => isCurrentUser) ?? ranking[0];
  const nextMilestone = Math.ceil((currentParticipant.xp + 1) / 1000) * 1000;
  const xpProgress = Math.min((currentParticipant.xp / nextMilestone) * 100, 100);
  const selectedPeriodDetails = periods.find(({ id }) => id === selectedPeriod)!;

  const changeSubject = (subject: Subject) => {
    setSelectedSubject(subject);
    setCurrentPage(0);
  };
  const changePeriod = (period: PeriodId) => {
    setSelectedPeriod(period);
    setCurrentPage(0);
  };
  const changeMetric = (metric: Metric) => {
    setSelectedMetric(metric);
    setCurrentPage(0);
  };

  const podium = [
    { participant: ranking[1], minHeight: 170 },
    { participant: ranking[0], minHeight: 210 },
    { participant: ranking[2], minHeight: 150 },
  ];

  return (
    <>
      <main className="min-w-0 flex-1 overflow-auto px-8 py-[31px] [scrollbar-width:thin] max-[1100px]:px-6 max-[760px]:px-4 max-[640px]:px-3 max-[640px]:py-4">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div><h1 className="text-[30px] leading-tight font-bold tracking-[-1px] max-[760px]:text-2xl">Constância que merece destaque.</h1><p className="mt-1.5 text-sm text-[#68766c] max-[760px]:text-xs">Cada sessão e cada questão contam. Celebre seu avanço, não só a posição.</p></div>
          <button className="flex h-10 cursor-pointer items-center gap-2 rounded-[10px] bg-[#12a34a] px-4 text-xs font-semibold text-white hover:bg-[#078337]" type="button" onClick={() => setShowRules(true)}><AppIcon name="info" className="size-4" />Ver regras de XP</button>
        </header>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <label className="relative"><span className="sr-only">Selecionar ranking</span><select className="h-10 min-w-[125px] cursor-pointer rounded-[10px] border border-[#e0e8df] bg-white py-2 pl-3 pr-9 text-xs" value={selectedSubject} onChange={(event) => changeSubject(event.target.value as Subject)}>{subjects.map((subject) => <option key={subject}>{subject}</option>)}</select></label>
            <span className="text-xs text-[#68766c]">{ranking.length} participantes{selectedSubject === "Geral" ? " · Todas as disciplinas" : " · Disciplina do seu cadastro"}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-[10px] bg-[#f0f4ef] p-1" role="group" aria-label="Ordenar ranking por">
              {([{ id: "xp", label: "XP" }, { id: "minutes", label: "Tempo de estudo" }] as const).map(({ id, label }) => <button className={`h-8 cursor-pointer rounded-[8px] px-3 text-[11px] ${selectedMetric === id ? "bg-white font-semibold text-[#078337]" : "text-[#637168]"}`} type="button" key={id} aria-pressed={selectedMetric === id} onClick={() => changeMetric(id)}>{label}</button>)}
            </div>
            <div className="inline-flex rounded-[10px] bg-[#f0f4ef] p-1" role="group" aria-label="Período do ranking">
              {periods.map(({ id, label }) => <button className={`h-8 cursor-pointer rounded-[8px] px-3 text-[11px] ${selectedPeriod === id ? "bg-white font-semibold text-[#078337]" : "text-[#637168]"}`} type="button" key={id} aria-pressed={selectedPeriod === id} onClick={() => changePeriod(id)}>{label}</button>)}
            </div>
          </div>
        </div>

        <div className="mb-5 flex items-center justify-between gap-3"><h2 className="text-xl font-medium">{selectedSubject === "Geral" ? "Destaques do ranking geral" : `Destaques de ${selectedSubject}`}</h2><span className="text-[10px] text-[#68766c]">{selectedPeriodDetails.dateLabel}</span></div>
        <section className="grid grid-cols-3 items-end gap-[18px] max-[760px]:grid-cols-1 max-[760px]:items-stretch" aria-label={`Destaques de ${selectedSubject}`}>
          {podium.map(({ participant, minHeight }) => {
            const rank = ranking.indexOf(participant) + 1;
            const primaryStat = selectedMetric === "xp" ? `${formatNumber(participant.xp)} XP` : formatDuration(participant.minutes);
            const secondaryStat = selectedMetric === "xp" ? `${participant.sessions} sessões · ${formatDuration(participant.minutes)} de estudo` : `${participant.sessions} sessões · ${formatNumber(participant.xp)} XP`;
            return <article className={`grid content-center justify-items-center gap-3 rounded-2xl border px-4 py-5 text-center ${participant.isCurrentUser ? "border-[#12a34a] bg-[#dcfce7]" : "border-[#e0e8df] bg-white"}`} style={{ minHeight }} key={participant.name}>
              <strong className={`text-[28px] leading-none ${participant.isCurrentUser ? "text-[#078337]" : "text-[#637168]"}`}>{rank}º</strong>
              <p className="text-sm">{participant.name}{participant.isCurrentUser ? " · Você" : ""}</p>
              <strong className="text-[27px] leading-none font-normal text-[#ed9100]">{primaryStat}</strong>
              <small className="text-[10px] text-[#68766c]">{secondaryStat}</small>
            </article>;
          })}
        </section>

        <div className="mt-[22px] grid grid-cols-[minmax(0,1.8fr)_minmax(250px,.65fr)] items-start gap-5 max-[1050px]:grid-cols-1">
          <section className="min-w-0 rounded-2xl border border-[#e0e8df] bg-white p-5 max-[640px]:p-4" aria-labelledby="ranking-table-title">
            <div className="mb-4"><h2 id="ranking-table-title" className="text-xl font-medium">Classificação {selectedSubject === "Geral" ? "geral" : "da disciplina"}</h2><p className="mt-3 text-[10px] text-[#68766c]">{selectedMetric === "xp" ? "Ordenada por XP" : "Ordenada por tempo de estudo"} · Variação nesta semana</p></div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[550px] border-collapse text-left text-xs">
                <thead className="h-9 bg-[#f7faf7] text-[9px] uppercase text-[#68766c]"><tr><th className="w-[62px] px-2 font-normal">Pos.</th><th className="font-normal">Aluno</th><th className="w-[82px] font-normal">Sessões</th><th className="w-[105px] font-normal">Tempo total</th><th className="w-[96px] font-normal">XP</th><th className="w-[48px] font-normal">Var.</th></tr></thead>
                <tbody>{pageRows.map((participant, index) => <tr className={`h-[70px] border-b border-[#e0e8df] last:border-b-0 ${participant.isCurrentUser ? "bg-[#dcfce7]" : ""}`} key={participant.name}><td className={`px-2 font-semibold ${participant.isCurrentUser ? "text-[#078337]" : "text-[#637168]"}`}>{String(firstRank + index).padStart(2, "0")}</td><td className="py-2 pr-3"><div>{participant.name}{participant.isCurrentUser ? " · Você" : ""}</div>{participant.isCurrentUser && <span className="mt-1 inline-flex whitespace-nowrap rounded-full bg-white px-2 py-1 text-[8px] font-semibold text-[#078337]">SUA POSIÇÃO</span>}</td><td>{participant.sessions}</td><td>{formatDuration(participant.minutes)}</td><td className="text-[#ed9100]">{formatNumber(participant.xp)}</td><td>{participant.change === 0 ? <span className="text-[#68766c]">—</span> : <span className={`inline-flex items-center gap-1 ${participant.change > 0 ? "text-[#078337]" : "text-[#68766c]"}`}><AppIcon name={participant.change > 0 ? "arrow-up" : "arrow-down"} className="size-3" />{Math.abs(participant.change)}</span>}</td></tr>)}</tbody>
              </table>
            </div>
            <footer className="mt-4 flex items-center justify-between gap-3 text-[10px] text-[#68766c]"><span>Exibindo {firstRank}–{Math.min(firstRank + pageRows.length - 1, ranking.length)} de {ranking.length} participantes</span><div className="flex gap-3"><button className="inline-flex items-center gap-1 text-[#078337] disabled:cursor-default disabled:opacity-40" type="button" disabled={currentPage === 0} onClick={() => setCurrentPage((value) => value - 1)}><AppIcon name="arrow-left" className="size-3.5" />Anterior</button><button className="inline-flex items-center gap-1 text-[#078337] disabled:cursor-default disabled:opacity-40" type="button" disabled={currentPage >= pageCount - 1} onClick={() => setCurrentPage((value) => value + 1)}>Próxima página<AppIcon name="arrow-right" className="size-3.5" /></button></div></footer>
          </section>

          <aside className="grid content-start gap-4">
            <section className="rounded-2xl border border-[#e0e8df] bg-white p-5"><h2 className="mb-4 text-lg font-medium">Como ganhar XP</h2><RuleDetails /></section>
            <section className="rounded-2xl bg-[#dcfce7] p-5"><h2 className="text-base font-medium">Sua próxima marca: {formatNumber(nextMilestone)} XP</h2><p className="mt-3 text-[10px] leading-4 text-[#68766c]">Faltam {formatNumber(Math.max(0, nextMilestone - currentParticipant.xp))} XP para alcançar sua próxima conquista.</p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/70" role="progressbar" aria-label="Progresso até a próxima marca" aria-valuenow={Math.round(xpProgress)} aria-valuemin={0} aria-valuemax={100}><div className="h-full rounded-full bg-[#ed9100]" style={{ width: `${xpProgress}%` }} /></div><p className="mt-3 text-[9px] text-[#68766c]">{formatNumber(currentParticipant.xp)} de {formatNumber(nextMilestone)} XP · {selectedSubject}</p></section>
          </aside>
        </div>
        <p className="mt-4 pb-1 text-[9px] text-[#68766c]">Sua posição atual: {currentUserRank}º lugar · Dados demonstrativos</p>
      </main>

      {showRules && <div className="fixed inset-0 z-30 grid place-items-center bg-black/40 p-4" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setShowRules(false); }}>
        <section className="w-full max-w-md rounded-2xl border border-[#e0e8df] bg-white p-6 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="xp-rules-title">
          <div className="mb-4 flex items-start justify-between gap-4"><div><h2 id="xp-rules-title" className="text-lg font-semibold">Como ganhar XP</h2><p className="mt-1 text-xs text-[#68766c]">O aprendizado constante também merece reconhecimento.</p></div><button className="grid size-8 place-items-center rounded-lg text-[#68766c] hover:bg-[#f0f4ef]" type="button" onClick={() => setShowRules(false)} aria-label="Fechar"><AppIcon name="close" className="size-4" /></button></div>
          <RuleDetails />
          <button className="mt-6 h-10 w-full rounded-[10px] bg-[#12a34a] text-xs font-semibold text-white" type="button" onClick={() => setShowRules(false)}>Entendi</button>
        </section>
      </div>}
    </>
  );
}
