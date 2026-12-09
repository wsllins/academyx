"use client";

import { useEffect, useMemo, useState } from "react";
import { AppIcon } from "../../../components/app-icon";

const subjects = [
  { name: "Matemática", teacher: "Helena Lima" },
  { name: "Português", teacher: "Camila Rocha" },
  { name: "Biologia", teacher: "Bruno Mendes" },
];

const activities = ["Resolução de questões", "Videoaulas", "Leitura / revisão"];
const activityShort: Record<string, string> = {
  "Resolução de questões": "Questões",
  Videoaulas: "Videoaulas",
  "Leitura / revisão": "Leitura / revisão",
};

type FocusSession = {
  id: string;
  date: string;
  time: string;
  subject: string;
  activity: string;
  minutes: number;
  source: "Cronometrada" | "Manual";
  content: string;
};

const seedSessions: FocusSession[] = [
  { id: "s1", date: "2026-10-11", time: "10:00", subject: "Biologia", activity: activities[0], minutes: 60, source: "Cronometrada", content: "20 questões · Genética mendeliana" },
  { id: "s2", date: "2026-10-10", time: "09:30", subject: "Biologia", activity: activities[1], minutes: 60, source: "Cronometrada", content: "Herança e leis de Mendel" },
  { id: "s3", date: "2026-10-09", time: "16:30", subject: "Biologia", activity: activities[2], minutes: 30, source: "Manual", content: "Resumo de genética" },
  { id: "s4", date: "2026-10-09", time: "14:00", subject: "Português", activity: activities[2], minutes: 60, source: "Manual", content: "Estratégias de interpretação" },
  { id: "s5", date: "2026-10-08", time: "15:00", subject: "Português", activity: activities[1], minutes: 60, source: "Cronometrada", content: "Interpretação de texto" },
  { id: "s6", date: "2026-10-07", time: "16:00", subject: "Português", activity: activities[0], minutes: 60, source: "Cronometrada", content: "20 questões · Interpretação de texto" },
  { id: "s7", date: "2026-10-07", time: "10:00", subject: "Matemática", activity: activities[2], minutes: 60, source: "Manual", content: "Raízes, vértice e gráfico" },
  { id: "s8", date: "2026-10-06", time: "14:00", subject: "Matemática", activity: activities[1], minutes: 90, source: "Cronometrada", content: "Funções do 2º grau" },
  { id: "s9", date: "2026-10-05", time: "09:00", subject: "Matemática", activity: activities[0], minutes: 120, source: "Cronometrada", content: "40 questões · Funções do 2º grau" },
];

const storageKey = "academyx-focus-sessions";

function isFocusSession(value: unknown): value is FocusSession {
  if (typeof value !== "object" || value === null) return false;
  const session = value as Record<string, unknown>;
  return (
    typeof session.id === "string" &&
    typeof session.date === "string" &&
    typeof session.time === "string" &&
    typeof session.subject === "string" &&
    typeof session.activity === "string" &&
    typeof session.minutes === "number" &&
    Number.isFinite(session.minutes) &&
    session.minutes > 0 &&
    (session.source === "Cronometrada" || session.source === "Manual") &&
    typeof session.content === "string"
  );
}

function formatMinutes(minutes: number) {
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}min`;
}

function formatDuration(minutes: number) {
  return minutes >= 60 ? formatMinutes(minutes) : `${minutes}min`;
}

function formatDate(iso: string, includeYear = true) {
  return new Date(`${iso}T12:00:00`)
    .toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
      ...(includeYear ? { year: "numeric" as const } : {}),
    })
    .replace(".", "");
}

function formatTimer(seconds: number) {
  const hours = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const remainingSeconds = String(seconds % 60).padStart(2, "0");
  return `${hours}:${minutes}:${remainingSeconds}`;
}

function durationFields(
  hours: number,
  minutes: number,
  onHoursChange: (value: number) => void,
  onMinutesChange: (value: number) => void,
  prefix: string,
) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <label className="grid gap-1.5 text-[10px] text-[#536259]">
        Horas
        <input className="h-10 min-w-0 rounded-[10px] border border-[#e0e8df] bg-[#f8faf7] px-3 text-xs" type="number" min={0} max={99} value={hours} onChange={(event) => onHoursChange(Number(event.target.value))} aria-label={`${prefix}: horas`} />
      </label>
      <label className="grid gap-1.5 text-[10px] text-[#536259]">
        Minutos
        <input className="h-10 min-w-0 rounded-[10px] border border-[#e0e8df] bg-[#f8faf7] px-3 text-xs" type="number" min={0} max={59} value={minutes} onChange={(event) => onMinutesChange(Number(event.target.value))} aria-label={`${prefix}: minutos`} />
      </label>
    </div>
  );
}

export default function StudentFocus() {
  const [sessions, setSessions] = useState<FocusSession[]>(seedSessions);
  const [storageError, setStorageError] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("Matemática");
  const [selectedActivity, setSelectedActivity] = useState(activities[0]);
  const [timerStatus, setTimerStatus] = useState<"ready" | "running" | "paused">("ready");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerStartedAt, setTimerStartedAt] = useState<number | null>(null);
  const [clockNow, setClockNow] = useState(Date.now);
  const [manualSubject, setManualSubject] = useState("Matemática");
  const [manualActivity, setManualActivity] = useState(activities[0]);
  const [manualDate, setManualDate] = useState("2026-10-12");
  const [manualMode, setManualMode] = useState<"duration" | "range">("duration");
  const [manualHours, setManualHours] = useState(0);
  const [manualMinutes, setManualMinutes] = useState(45);
  const [manualStart, setManualStart] = useState("09:00");
  const [manualEnd, setManualEnd] = useState("09:45");
  const [manualMessage, setManualMessage] = useState("Rascunho · ainda não adicionado ao histórico");
  const [editingId, setEditingId] = useState<string | null>(seedSessions[0]?.id ?? null);
  const [editSubject, setEditSubject] = useState(seedSessions[0]?.subject ?? "");
  const [editActivity, setEditActivity] = useState(seedSessions[0]?.activity ?? activities[0]);
  const [editHours, setEditHours] = useState(Math.floor((seedSessions[0]?.minutes ?? 0) / 60));
  const [editMinutes, setEditMinutes] = useState((seedSessions[0]?.minutes ?? 0) % 60);
  const [filterSubject, setFilterSubject] = useState("all");
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const loadEditValues = (session: FocusSession | null) => {
    setEditSubject(session?.subject ?? "");
    setEditActivity(session?.activity ?? activities[0]);
    setEditHours(Math.floor((session?.minutes ?? 0) / 60));
    setEditMinutes((session?.minutes ?? 0) % 60);
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (!saved) return;
      const parsed: unknown = JSON.parse(saved);
      if (!Array.isArray(parsed) || !parsed.every(isFocusSession)) {
        setStorageError("Os dados salvos das sessões estão inválidos. Os dados demonstrativos continuam disponíveis.");
        return;
      }
      setSessions(parsed);
      setEditingId(parsed[0]?.id ?? null);
      loadEditValues(parsed[0] ?? null);
    } catch (error) {
      setStorageError(
        error instanceof Error
          ? `Não foi possível carregar as sessões salvas: ${error.message}`
          : "Não foi possível carregar as sessões salvas.",
      );
    }
  }, []);

  useEffect(() => {
    if (timerStatus !== "running") return;
    const interval = window.setInterval(() => setClockNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [timerStatus]);

  useEffect(() => {
    if (!deleteId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDeleteId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleteId]);

  const persistSessions = (next: FocusSession[]) => {
    setSessions(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setStorageError("");
    } catch (error) {
      setStorageError(
        error instanceof Error
          ? `A sessão foi atualizada, mas não pôde ser salva: ${error.message}`
          : "A sessão foi atualizada, mas não pôde ser salva no navegador.",
      );
    }
  };

  const filteredSessions = useMemo(
    () => sessions.filter((session) => filterSubject === "all" || session.subject === filterSubject),
    [filterSubject, sessions],
  );
  const pageSize = 5;
  const pageCount = Math.max(1, Math.ceil(filteredSessions.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleSessions = filteredSessions.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const editingSession = sessions.find((session) => session.id === editingId);
  const runningElapsed = timerStatus === "running" && timerStartedAt !== null
    ? elapsedSeconds + Math.floor((clockNow - timerStartedAt) / 1000)
    : elapsedSeconds;

  const beginSession = () => {
    setElapsedSeconds(0);
    setClockNow(Date.now());
    setTimerStartedAt(Date.now());
    setTimerStatus("running");
  };

  const pauseSession = () => {
    if (timerStartedAt === null) return;
    setElapsedSeconds(elapsedSeconds + Math.floor((Date.now() - timerStartedAt) / 1000));
    setTimerStartedAt(null);
    setTimerStatus("paused");
  };

  const finishSession = () => {
    const finalSeconds = timerStatus === "running" && timerStartedAt !== null
      ? elapsedSeconds + Math.floor((Date.now() - timerStartedAt) / 1000)
      : elapsedSeconds;
    const now = new Date();
    const session: FocusSession = {
      id: `timer-${Date.now()}`,
      date: now.toISOString().slice(0, 10),
      time: now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      subject: selectedSubject,
      activity: selectedActivity,
      minutes: Math.max(1, Math.round(finalSeconds / 60)),
      source: "Cronometrada",
      content: "Sessão de foco",
    };
    const next = [session, ...sessions];
    persistSessions(next);
    setPage(1);
    setFilterSubject("all");
    setEditingId(session.id);
    loadEditValues(session);
    setElapsedSeconds(0);
    setTimerStartedAt(null);
    setTimerStatus("ready");
  };

  const saveManualSession = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    let minutes = manualHours * 60 + manualMinutes;
    let time = "09:00";

    if (manualMode === "range") {
      const [startHour, startMinute] = manualStart.split(":").map(Number);
      const [endHour, endMinute] = manualEnd.split(":").map(Number);
      minutes = endHour * 60 + endMinute - (startHour * 60 + startMinute);
      time = manualStart;
    }
    if (!Number.isFinite(minutes) || minutes < 1) {
      setManualMessage("Informe uma duração válida maior que zero.");
      return;
    }

    const session: FocusSession = {
      id: `manual-${Date.now()}`,
      date: manualDate,
      time,
      subject: manualSubject,
      activity: manualActivity,
      minutes,
      source: "Manual",
      content: "Sessão adicionada manualmente",
    };
    const next = [session, ...sessions];
    persistSessions(next);
    setPage(1);
    setFilterSubject("all");
    setEditingId(session.id);
    loadEditValues(session);
    setManualMessage("Sessão adicionada ao histórico.");
  };

  const startEditing = (session: FocusSession) => {
    setEditingId(session.id);
    loadEditValues(session);
    setDeleteId(null);
  };

  const saveEdit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const minutes = editHours * 60 + editMinutes;
    if (!editingSession || !Number.isFinite(minutes) || minutes < 1) return;
    persistSessions(sessions.map((session) =>
      session.id === editingSession.id
        ? { ...session, subject: editSubject, activity: editActivity, minutes }
        : session,
    ));
  };

  const deleteSession = () => {
    if (!deleteId) return;
    const next = sessions.filter((session) => session.id !== deleteId);
    if (editingId === deleteId) {
      const nextEditing = next[0] ?? null;
      setEditingId(nextEditing?.id ?? null);
      if (nextEditing) startEditing(nextEditing);
    }
    persistSessions(next);
    setDeleteId(null);
    setPage(1);
  };

  const weekSessions = sessions.filter((session) => session.date >= "2026-10-05" && session.date <= "2026-10-11");
  const weekMinutes = weekSessions.reduce((total, session) => total + session.minutes, 0);

  return (
    <main className="min-w-0 flex-1 overflow-auto px-8 py-[27px] [scrollbar-width:thin] max-[1100px]:px-6 max-[760px]:px-4 max-[640px]:px-3 max-[640px]:py-4">
        <header className="mb-[20px]">
          <h1 className="text-[30px] leading-[1.2] font-bold tracking-[-1px] max-[760px]:text-[24px]">Foco no que faz você avançar.</h1>
          <p className="mt-1.5 text-sm text-[#68766c] max-[760px]:text-xs">Dê tempo ao seu aprendizado e mantenha seu estudo em dia.</p>
        </header>
        {storageError && <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900" role="alert">{storageError}</p>}

        <div className="grid grid-cols-[minmax(0,1.8fr)_minmax(320px,.98fr)] items-stretch gap-5 max-[1050px]:grid-cols-1">
          <section className="min-w-0 rounded-[17px] border border-[#e0e8df] bg-white p-[21px] max-[400px]:p-4" aria-labelledby="focus-heading">
            <div className="flex items-center justify-between gap-3">
              <h2 id="focus-heading" className="flex items-center gap-2.5 text-lg font-semibold"><AppIcon name="check" className="size-5" /> Sua sessão de foco</h2>
              <span className="rounded-lg bg-[#fff7e6] px-2.5 py-1.5 text-[9px] font-medium text-[#9a6700]">{timerStatus === "running" ? "Sessão em andamento" : timerStatus === "paused" ? "Sessão pausada" : "Pronto para estudar"}</span>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3"><label className="text-[11px] font-medium">Disciplina *</label><span className="text-[9px] text-[#68766c]">Suas 3 disciplinas</span></div>
            <div className="mt-2 grid grid-cols-3 gap-2.5 max-[400px]:grid-cols-1">
              {subjects.map(({ name, teacher }) => {
                const selected = selectedSubject === name;
                return <button key={name} className={`flex min-h-[82px] cursor-pointer flex-col justify-between rounded-[11px] border p-3 text-left ${selected ? "border-[#12a34a] bg-[#dcfce7] text-[#078337]" : "border-[#e0e8df] bg-[#f8faf7] text-[#243027]"}`} type="button" aria-pressed={selected} onClick={() => setSelectedSubject(name)}><span className="flex w-full justify-between"><AppIcon name={name === "Matemática" ? "calculator" : name === "Português" ? "languages" : "leaf"} className="size-5" /><span className={`grid size-3 place-items-center rounded-full border ${selected ? "border-[#12a34a] bg-[#12a34a]" : "border-[#d5dfd5] bg-white"}`}>{selected && <span className="size-1.5 rounded-full bg-white" />}</span></span><span className="mt-2 text-[12px] font-semibold">{name}</span><small className="text-[10px] opacity-70">{teacher}</small></button>;
              })}
            </div>
            <div className="mt-4 text-[11px] font-medium">Tipo de atividade *</div>
            <div className="mt-2 grid grid-cols-3 gap-2.5 max-[500px]:grid-cols-1" role="radiogroup" aria-label="Tipo de atividade">
              {activities.map((activity) => {
                const selected = selectedActivity === activity;
                return <button key={activity} className={`flex min-h-10 cursor-pointer items-center gap-2 rounded-[10px] border px-2.5 text-left text-[10px] ${selected ? "border-[#12a34a] bg-[#dcfce7] text-[#078337]" : "border-[#e0e8df] bg-[#f8faf7] text-[#536259]"}`} type="button" role="radio" aria-checked={selected} onClick={() => setSelectedActivity(activity)}><span className={`grid size-3 place-items-center rounded-full border ${selected ? "border-[#12a34a] bg-[#12a34a]" : "border-[#d5dfd5] bg-white"}`}>{selected && <span className="size-1.5 rounded-full bg-white" />}</span>{activity}</button>;
              })}
            </div>
            <div className="mt-4 grid min-h-[154px] place-items-center rounded-[13px] bg-[#f7faf7] px-3 py-4 text-center">
              <div><div className="text-[9px] font-semibold text-[#68766c]">TEMPO EFETIVO DE ESTUDO</div><div className="mt-1 text-[58px] leading-none font-bold tracking-[-2px] tabular-nums max-[500px]:text-[46px]" aria-live="off">{formatTimer(runningElapsed)}</div><p className="mt-2 flex items-center justify-center gap-2 text-[10px] text-[#68766c]"><AppIcon name={timerStatus === "running" ? "clock" : timerStatus === "paused" ? "pause" : "play"} className="size-4 shrink-0" />{timerStatus === "running" ? "Cronômetro ativo · pausas não contam como estudo" : timerStatus === "paused" ? "Pausas não contam como tempo de estudo" : "Inicie uma sessão quando estiver pronto"}</p><p className="mt-1 text-[9px] text-[#68766c]">Disciplina: {selectedSubject} · {selectedActivity}</p></div>
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
              {timerStatus === "ready" && <button className="h-10 cursor-pointer rounded-[10px] bg-[#12a34a] px-4 text-[11px] font-semibold text-white" type="button" onClick={beginSession}><AppIcon name="play" className="mr-1 inline size-4 align-[-3px]" />Iniciar sessão</button>}
              {timerStatus === "running" && <button className="h-10 cursor-pointer rounded-[10px] border border-[#e0e8df] bg-[#f0f4ef] px-4 text-[11px] font-semibold text-[#536259]" type="button" onClick={pauseSession}><AppIcon name="pause" className="mr-1 inline size-4 align-[-3px]" />Pausar sessão</button>}
              {timerStatus === "paused" && <button className="h-10 cursor-pointer rounded-[10px] bg-[#12a34a] px-4 text-[11px] font-semibold text-white" type="button" onClick={() => { setClockNow(Date.now()); setTimerStartedAt(Date.now()); setTimerStatus("running"); }}><AppIcon name="play" className="mr-1 inline size-4 align-[-3px]" />Retomar sessão</button>}
              {timerStatus !== "ready" && <button className="h-10 cursor-pointer rounded-[10px] border border-[#e0e8df] bg-white px-4 text-[11px] font-medium text-[#078337]" type="button" onClick={finishSession}><AppIcon name="check" className="mr-1 inline size-4 align-[-3px]" />Concluir e salvar</button>}
            </div>
            <p className="mt-3 text-center text-[10px] text-[#68766c]">Ao pausar, o tempo deixa de contar. Conclua para registrar no histórico.</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e0e8df] pt-4"><p className="text-[10px] leading-5"><strong>* Disciplina e atividade são obrigatórias.</strong><span className="block text-[#68766c]">Sessões pausadas e alterações não salvas não entram nos totais.</span><span className="block text-[#68766c]">Iniciar nova sessão descarta o tempo pausado sem salvar.</span></p><button className="h-10 cursor-pointer rounded-[10px] border border-[#e0e8df] bg-[#f0f4ef] px-3 text-[10px] font-medium text-[#536259] disabled:cursor-not-allowed disabled:opacity-50" type="button" disabled={timerStatus !== "paused"} onClick={() => { setElapsedSeconds(0); setTimerStartedAt(null); setTimerStatus("ready"); }}><AppIcon name="play" className="mr-1 inline size-4 align-[-3px]" />Iniciar nova sessão</button></div>
          </section>

          <section className="min-w-0 rounded-[17px] border border-[#e0e8df] bg-white p-[21px] max-[400px]:p-4" aria-labelledby="manual-heading">
            <div><h2 id="manual-heading" className="text-lg font-semibold tracking-[-.3px]">Adicionar sessão manual</h2><p className="mt-1 text-[11px] text-[#68766c]">Estudou sem cronômetro? Registre aqui.</p></div>
            <form className="mt-5 grid gap-4" onSubmit={saveManualSession}>
              <label className="grid gap-1.5 text-[11px] text-[#536259]">Disciplina *
                <select className="h-10 rounded-[10px] border border-[#e0e8df] bg-[#f8faf7] px-3 text-xs" value={manualSubject} onChange={(event) => setManualSubject(event.target.value)}>{subjects.map(({ name }) => <option key={name}>{name}</option>)}</select>
              </label>
              <p className="-mt-3 text-[9px] text-[#68766c]">Matemática, Português ou Biologia · seu cadastro</p>
              <label className="grid gap-1.5 text-[11px] text-[#536259]">Tipo de atividade *
                <select className="h-10 rounded-[10px] border border-[#e0e8df] bg-[#f8faf7] px-3 text-xs" value={manualActivity} onChange={(event) => setManualActivity(event.target.value)}>{activities.map((activity) => <option key={activity}>{activity}</option>)}</select>
              </label>
              <label className="grid gap-1.5 text-[11px] text-[#536259]">Data do estudo *
                <input className="h-10 rounded-[10px] border border-[#e0e8df] bg-[#f8faf7] px-3 text-xs" type="date" value={manualDate} required onChange={(event) => setManualDate(event.target.value)} />
              </label>
              <fieldset className="grid gap-2 border-0 p-0">
                <legend className="mb-2 text-[11px] text-[#536259]">Como deseja informar o tempo?</legend>
                <div className="grid grid-cols-2 rounded-[10px] bg-[#f0f4ef] p-1">
                  <button className={`h-8 cursor-pointer rounded-lg text-[10px] ${manualMode === "duration" ? "bg-white font-semibold text-[#078337]" : "text-[#68766c]"}`} type="button" aria-pressed={manualMode === "duration"} onClick={() => setManualMode("duration")}>Duração</button>
                  <button className={`h-8 cursor-pointer rounded-lg text-[10px] ${manualMode === "range" ? "bg-white font-semibold text-[#078337]" : "text-[#68766c]"}`} type="button" aria-pressed={manualMode === "range"} onClick={() => setManualMode("range")}>Início e fim</button>
                </div>
                {manualMode === "duration" ? <div><label className="mb-1.5 block text-[10px] text-[#536259]">Duração da sessão</label>{durationFields(manualHours, manualMinutes, setManualHours, setManualMinutes, "Duração da sessão")}</div> : <div className="grid grid-cols-2 gap-3"><label className="grid gap-1.5 text-[10px] text-[#536259]">Início<input className="h-10 rounded-[10px] border border-[#e0e8df] bg-[#f8faf7] px-3 text-xs" type="time" value={manualStart} onChange={(event) => setManualStart(event.target.value)} /></label><label className="grid gap-1.5 text-[10px] text-[#536259]">Fim<input className="h-10 rounded-[10px] border border-[#e0e8df] bg-[#f8faf7] px-3 text-xs" type="time" value={manualEnd} onChange={(event) => setManualEnd(event.target.value)} /></label></div>}
              </fieldset>
              <div className="flex gap-2 rounded-[11px] bg-[#f7faf7] p-3 text-[10px] leading-[1.5] text-[#68766c]"><AppIcon name="info" className="size-4 shrink-0" /><span>Informe apenas o tempo efetivo, sem pausas. O registro será adicionado ao histórico.</span></div>
              <div className="flex flex-wrap gap-2"><button className="h-10 cursor-pointer rounded-[10px] bg-[#12a34a] px-4 text-[11px] font-semibold text-white hover:bg-[#078337]" type="submit"><AppIcon name="plus" className="mr-1 inline size-4 align-[-3px]" />Salvar sessão manual</button><button className="h-10 cursor-pointer rounded-[10px] border border-[#e0e8df] bg-white px-3 text-[11px] font-medium text-[#078337]" type="button" onClick={() => { setManualSubject("Matemática"); setManualActivity(activities[0]); setManualDate("2026-10-12"); setManualMode("duration"); setManualHours(0); setManualMinutes(45); setManualStart("09:00"); setManualEnd("09:45"); setManualMessage("Rascunho · ainda não adicionado ao histórico"); }}>Limpar</button></div>
              <p className={`text-[9px] ${manualMessage.startsWith("Informe") ? "text-[#b42318]" : "text-[#68766c]"}`} aria-live="polite">{manualMessage}</p>
            </form>
          </section>
        </div>

        <section className="my-[18px] grid grid-cols-[1fr_.65fr_2.1fr] items-center gap-4 rounded-[16px] bg-[#dcfce7] px-[18px] py-4 max-[760px]:grid-cols-2 max-[480px]:grid-cols-1" aria-label="Resumo semanal">
          <div><div className="text-[9px] font-semibold text-[#078337]">SEMANA CONCLUÍDA · 05–11 OUT. 2026</div><strong className="mt-1 block text-[25px] leading-tight font-bold">{formatMinutes(weekMinutes)}</strong><span className="text-[10px]">de estudo</span></div>
          <div><strong className="block text-[19px] font-semibold">{weekSessions.length} sessões</strong><span className="text-[10px] text-[#68766c]">Somente concluídas</span></div>
          <div className="text-[11px] leading-6"><strong className="font-medium">{subjects.map(({ name }) => `${name} ${formatDuration(weekSessions.filter((session) => session.subject === name).reduce((total, session) => total + session.minutes, 0))}`).join(" · ")}</strong><span className="block text-[9px] text-[#68766c]">Pausas, sessão atual e alterações não salvas não entram nos totais.</span></div>
        </section>

        <div className="grid grid-cols-[minmax(0,1.8fr)_minmax(320px,.98fr)] items-start gap-5 max-[1050px]:grid-cols-1">
          <section className="min-w-0 rounded-[17px] border border-[#e0e8df] bg-white p-[21px] max-[400px]:p-4" aria-labelledby="history-heading">
            <div className="flex items-start justify-between gap-3"><div><h2 id="history-heading" className="text-lg font-semibold tracking-[-.3px]">Seu histórico de sessões</h2><p className="mt-1 text-[10px] text-[#68766c]">Edite ou exclua sessões cronometradas e manuais.</p></div><span className="whitespace-nowrap rounded-lg bg-[#dcfce7] px-2.5 py-1.5 text-[9px] font-semibold text-[#078337]">{filteredSessions.length} concluídas</span></div>
            <div className="mt-4 flex flex-wrap items-center gap-2"><span className="flex h-9 items-center gap-2 rounded-lg border border-[#e0e8df] px-2.5 text-[10px] text-[#536259]"><AppIcon name="calendar" className="size-4" />Todas as datas</span><label className="relative"><span className="sr-only">Filtrar disciplina</span><select className="h-9 cursor-pointer rounded-lg border border-[#e0e8df] bg-white pl-3 pr-8 text-[10px] text-[#243027]" value={filterSubject} onChange={(event) => { setFilterSubject(event.target.value); setPage(1); }}><option value="all">Todas as disciplinas</option>{subjects.map(({ name }) => <option key={name} value={name}>{name}</option>)}</select></label><span className="ml-auto text-[9px] text-[#68766c]">Mais recentes</span></div>
            <div className="mt-4 w-full overflow-x-auto"><table className="w-full min-w-[590px] border-collapse text-left"><thead><tr className="h-9 bg-[#f7faf7] text-[8px] font-medium text-[#68766c]"><th className="pl-2.5">DATA · INÍCIO</th><th>DISCIPLINA</th><th>ATIVIDADE</th><th className="text-right">DURAÇÃO</th><th className="pr-2.5 text-right">AÇÕES</th></tr></thead><tbody>{visibleSessions.length ? visibleSessions.map((session) => <tr className={`h-[63px] border-b border-[#e0e8df] ${editingId === session.id ? "bg-[#dcfce7]" : ""}`} key={session.id}><td className="px-2.5 text-[10px] text-[#536259]">{formatDate(session.date)}<small className="mt-1 block text-[9px] text-[#68766c]">{session.time}</small></td><td className="px-2 text-[10px]"><strong>{session.subject}</strong><small className="mt-1 block text-[9px] text-[#68766c]">{session.source}</small></td><td className="px-2 text-[10px]">{activityShort[session.activity] ?? session.activity}</td><td className="px-2 text-right text-[10px] font-semibold">{formatDuration(session.minutes)}</td><td className="whitespace-nowrap px-2.5 text-right"><button className="px-1 text-[10px] font-medium text-[#078337] hover:underline" type="button" onClick={() => startEditing(session)}>{editingId === session.id ? "Editando" : "Editar"}</button><button className="px-1 text-[10px] text-[#b42318] hover:underline" type="button" onClick={() => setDeleteId(session.id)}>Excluir</button></td></tr>) : <tr><td className="p-6 text-center text-xs text-[#68766c]" colSpan={5}>Nenhuma sessão encontrada para esta disciplina.</td></tr>}</tbody></table></div>
            <div className="mt-3 flex items-center justify-between gap-2 text-[9px] text-[#68766c]"><span>Exibindo {visibleSessions.length} de {filteredSessions.length} sessões · Página {currentPage} de {pageCount}</span><div className="flex gap-2"><button className="disabled:opacity-40" type="button" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>Anterior</button><button className="font-semibold text-[#078337] disabled:opacity-40" type="button" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)}>Próxima <AppIcon name="arrow-right" className="ml-1 inline size-3.5 align-[-2px]" /></button></div></div>
            {deleteId && <div className="mt-4 rounded-[11px] border border-[#fee2e2] bg-[#fff4f2] p-3.5" role="alertdialog" aria-label="Confirmar exclusão"><div className="flex gap-2.5"><AppIcon name="file-x" className="size-4 shrink-0 text-[#b42318]" /><div><strong className="text-[11px]">Excluir sessão de {sessions.find((session) => session.id === deleteId)?.subject} em {formatDate(sessions.find((session) => session.id === deleteId)?.date ?? "2026-10-01", false)}?</strong><p className="mt-1 text-[10px] text-[#68766c]">O tempo desta sessão será removido dos totais. Esta ação não pode ser desfeita.</p><div className="mt-3 flex gap-2"><button className="h-9 rounded-lg border border-[#e0e8df] bg-white px-3 text-[10px] font-medium text-[#078337]" type="button" onClick={() => setDeleteId(null)}>Cancelar</button><button className="h-9 rounded-lg border border-[#b42318] bg-white px-3 text-[10px] font-medium text-[#b42318]" type="button" onClick={deleteSession}>Confirmar exclusão</button></div></div></div></div>}
          </section>

          <aside className={`min-w-0 rounded-[17px] border p-[21px] max-[400px]:p-4 ${editingSession ? "border-[#12a34a] bg-white" : "border-dashed border-[#cdd8ce] bg-white text-center"}`}>
            {!editingSession ? <><div className="mx-auto grid size-10 place-items-center rounded-full bg-[#f0f4ef] text-[#078337]"><AppIcon name="edit" className="size-5" /></div><h2 className="mt-3 text-sm font-semibold">Editar sessão</h2><p className="mt-1 text-[11px] text-[#68766c]">Escolha uma sessão no histórico para ajustar disciplina, atividade ou duração.</p></> : <>
              <div className="flex items-start justify-between gap-3"><div><h2 className="text-lg font-semibold tracking-[-.3px]">Editar sessão</h2><div className="mt-2 flex items-center gap-2 text-[10px]"><span className="rounded-md bg-[#dcfce7] px-2 py-1 text-[#078337]">{editingSession.source}</span><span className="text-[#68766c]">{formatDate(editingSession.date, false)} · {editingSession.time}</span></div></div><button className="text-[#68766c]" type="button" aria-label="Fechar edição" onClick={() => setEditingId(null)}><AppIcon name="close" className="size-4" /></button></div>
              <p className="mt-4 text-[10px] leading-5 text-[#68766c]">Corrija a disciplina, atividade ou o tempo efetivo de uma sessão concluída.</p>
              <form className="mt-3 grid gap-4" onSubmit={saveEdit}>
                <label className="grid gap-1.5 text-[11px] text-[#536259]">Disciplina *
                  <select className="h-10 rounded-[10px] border border-[#e0e8df] bg-[#f8faf7] px-3 text-xs" value={editSubject} onChange={(event) => setEditSubject(event.target.value)}>{subjects.map(({ name }) => <option key={name}>{name}</option>)}</select>
                </label>
                <label className="grid gap-1.5 text-[11px] text-[#536259]">Tipo de atividade *
                  <select className="h-10 rounded-[10px] border border-[#e0e8df] bg-[#f8faf7] px-3 text-xs" value={editActivity} onChange={(event) => setEditActivity(event.target.value)}>{activities.map((activity) => <option key={activity}>{activity}</option>)}</select>
                </label>
                <div className="flex items-center justify-between gap-3 rounded-[10px] bg-[#f7faf7] p-3"><div className="text-[10px] leading-5 text-[#68766c]">Tempo originalmente registrado<small className="block">Calculado sem pausas</small></div><strong className="whitespace-nowrap text-xs">{formatDuration(editingSession.minutes)}</strong></div>
                <div><strong className="mb-2 block text-[11px]">Duração ajustada *</strong>{durationFields(editHours, editMinutes, setEditHours, setEditMinutes, "Duração ajustada")}</div>
                <p className="rounded-[10px] bg-[#fff7e6] p-3 text-[10px] leading-[1.5] text-[#805b10]">Alterações ainda não salvas. Ao salvar, o total da semana é recalculado.</p>
                <div className="flex flex-wrap gap-2"><button className="h-10 rounded-[10px] bg-[#12a34a] px-3.5 text-[10px] font-semibold text-white" type="submit"><AppIcon name="check" className="mr-1 inline size-4 align-[-3px]" />Salvar alterações</button><button className="h-10 rounded-[10px] border border-[#e0e8df] bg-white px-3 text-[10px] font-medium text-[#078337]" type="button" onClick={() => { startEditing(editingSession); }}>Descartar</button></div>
              </form>
            </>}
          </aside>
        </div>
        <footer className="mt-4 pb-2 text-[10px] text-[#68766c]">Somente disciplinas vinculadas ao seu cadastro</footer>
    </main>
  );
}
