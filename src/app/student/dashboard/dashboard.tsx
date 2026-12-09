"use client";

import Link from "next/link";
import { useState } from "react";
import { AppIcon } from "../../../components/app-icon";

type Period = "day" | "week" | "month" | "semester" | "total" | "custom";

const periodLabels: Record<Exclude<Period, "custom">, string> = {
  day: "Dia selecionado",
  week: "Semana selecionada",
  month: "Mês selecionado",
  semester: "Semestre selecionado",
  total: "Todo o período",
};

const chartDays = [
  { day: "Seg, 05", short: "Seg", value: "2h", height: "100%" },
  { day: "Ter, 06", short: "Ter", value: "1h 30min", height: "75%" },
  { day: "Qua, 07", short: "Qua", value: "2h", height: "100%" },
  { day: "Qui, 08", short: "Qui", value: "1h", height: "50%" },
  { day: "Sex, 09", short: "Sex", value: "1h 30min", height: "75%" },
  { day: "Sáb, 10", short: "Sáb", value: "1h", height: "50%" },
  { day: "Dom, 11", short: "Dom", value: "1h", height: "50%" },
];

const sessions = [
  ["11 out. · 10:00", "Biologia", "Resolução de questões", "20 questões · Genética mendeliana", "1h 00min"],
  ["10 out. · 09:30", "Biologia", "Videoaulas", "Herança e leis de Mendel", "1h 00min"],
  ["09 out. · 16:30", "Biologia", "Leitura / revisão", "Resumo de genética", "30min"],
  ["09 out. · 14:00", "Português", "Leitura / revisão", "Estratégias de interpretação", "1h 00min"],
  ["08 out. · 15:00", "Português", "Videoaulas", "Interpretação de texto", "1h 00min"],
  ["07 out. · 16:00", "Português", "Resolução de questões", "20 questões · Interpretação de texto", "1h 00min"],
  ["07 out. · 10:00", "Matemática", "Leitura / revisão", "Raízes, vértice e gráfico", "1h 00min"],
  ["06 out. · 14:00", "Matemática", "Videoaulas", "Funções do 2º grau", "1h 30min"],
  ["05 out. · 09:00", "Matemática", "Resolução de questões", "40 questões · Funções do 2º grau", "2h 00min"],
];

const disciplineRows = [
  ["Matemática", "Prof. Helena Lima", "2h 00min", "1h 30min", "1h 00min", "4h 30min"],
  ["Português", "Prof. Camila Rocha", "1h 00min", "1h 00min", "1h 00min", "3h 00min"],
  ["Biologia", "Prof. Bruno Mendes", "1h 00min", "1h 00min", "30min", "2h 30min"],
];

const questionAccuracy = [
  { subject: "Biologia", correct: "15/20", accuracy: 75 },
  { subject: "Matemática", correct: "32/40", accuracy: 80 },
  { subject: "Português", correct: "17/20", accuracy: 85 },
];

function shiftDate(value: string, days: number) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

function daysBetween(start: string, end: string) {
  const toUtcDay = (value: string) => {
    const [year, month, day] = value.split("-").map(Number);
    return Date.UTC(year, month - 1, day);
  };
  return (toUtcDay(end) - toUtcDay(start)) / 86_400_000 + 1;
}

function formatCustomRange(start: string, end: string) {
  const formatDate = (value: string) => {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString("pt-BR");
  };
  return `${formatDate(start)}–${formatDate(end)}`;
}

function formatRange(period: Period, anchor: Date) {
  if (period === "day") {
    return anchor
      .toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })
      .replace(".", "");
  }
  if (period === "month") {
    return anchor.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  }
  if (period === "semester") {
    const firstMonth = anchor.getMonth() < 6 ? 0 : 6;
    const start = new Date(anchor.getFullYear(), firstMonth, 1);
    const end = new Date(anchor.getFullYear(), firstMonth + 6, 0);
    const formatMonth = (date: Date) => date.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");
    return `${String(start.getDate()).padStart(2, "0")} ${formatMonth(start)} – ${String(end.getDate()).padStart(2, "0")} ${formatMonth(end)}. ${end.getFullYear()}`;
  }

  const start = new Date(anchor);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  return `${String(start.getDate()).padStart(2, "0")}–${String(end.getDate()).padStart(2, "0")} ${end.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "")}. ${end.getFullYear()}`;
}

export default function StudentDashboard() {
  const [period, setPeriod] = useState<Period>("week");
  const [anchorDate, setAnchorDate] = useState(() => new Date(2026, 9, 5));
  const [customStart, setCustomStart] = useState("2026-10-05");
  const [customEnd, setCustomEnd] = useState("");
  const [rangeError, setRangeError] = useState("");

  const handleCustomDate = (changed: "start" | "end", value: string) => {
    let start = changed === "start" ? value : customStart;
    let end = changed === "end" ? value : customEnd;
    let message = "";

    if (!start || !end) {
      if (changed === "start") setCustomStart(start);
      else setCustomEnd(end);
      setRangeError("Selecione uma data inicial e uma data final.");
      return;
    }

    if (start > end) {
      if (changed === "start") end = start;
      else start = end;
      message = "As datas foram ajustadas para manter a data inicial antes da final.";
    } else if (daysBetween(start, end) > 30) {
      if (changed === "start") end = shiftDate(start, 29);
      else start = shiftDate(end, -29);
      message = "O período foi ajustado ao limite máximo de 30 dias.";
    }

    setCustomStart(start);
    setCustomEnd(end);
    setRangeError(message);
  };

  const stepDate = (direction: number) => {
    const next = new Date(anchorDate);
    if (period === "day") next.setDate(next.getDate() + direction);
    else if (period === "month" || period === "semester") {
      const day = next.getDate();
      next.setDate(1);
      next.setMonth(next.getMonth() + direction * (period === "semester" ? 6 : 1));
      next.setDate(Math.min(day, new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()));
    } else {
      next.setDate(next.getDate() + direction * 7);
    }
    setAnchorDate(next);
  };

  return (
    <main className="min-w-0 flex-1 overflow-auto px-8 py-[31px] [scrollbar-width:thin] max-[1100px]:px-6 max-[760px]:px-4 max-[760px]:py-[22px] max-[640px]:px-3 max-[640px]:py-4">
        <div className="mb-[22px] flex items-center justify-between gap-5 max-[760px]:flex-col max-[760px]:items-start max-[760px]:gap-[14px]">
          <div>
            <h1 className="text-[30px] leading-[1.25] font-bold tracking-[-1.1px] max-[1100px]:text-[26px] max-[760px]:text-[23px]">Seu esforço, seu próximo avanço.</h1>
            <p className="mt-[7px] text-sm text-[#68766c] max-[760px]:text-xs">Olá. Acompanhe seu ritmo e descubra como você está aprendendo.</p>
          </div>
          <Link className="flex h-[43px] shrink-0 items-center gap-2 rounded-[11px] bg-[#12a34a] px-4 text-xs font-semibold text-white hover:bg-[#078337] max-[760px]:self-end" href="/student/focus">
            <AppIcon name="play" className="size-4 shrink-0" /> Continuar estudando
          </Link>
        </div>

        <div className="relative mb-[22px] flex items-start justify-between gap-4 max-[1120px]:flex-col max-[1120px]:items-start max-[400px]:w-full">
          <div className={`flex min-h-10 ${period === "custom" ? "w-[440px] flex-none max-[640px]:flex-auto" : "w-[370px]"} max-w-full flex-wrap items-center ${period === "custom" ? "gap-1" : ""} rounded-[11px] bg-[#f0f4ef] p-1 max-[1120px]:w-full`} role="group" aria-label="Filtrar período">
            {([
              ["day", "Dia"],
              ["week", "Semana"],
              ["month", "Mês"],
              ["semester", "Semestre"],
              ["total", "Total"],
              ["custom", "Personalizado"],
            ] as const).map(([id, label]) => {
              const active = period === id;
              const isCustom = id === "custom";
              const isCustomPeriod = period === "custom";
              const itemLayout = isCustom
                ? active
                  ? "ml-auto w-auto flex-none gap-1.5 px-2 max-[640px]:ml-auto"
                  : "w-9 flex-none"
                : isCustomPeriod
                  ? "min-w-[50px] flex-1 max-[640px]:min-w-[48px]"
                  : "min-w-[50px] flex-1 max-[400px]:min-w-[48px]";
              return (
                <button key={id} className={`inline-flex h-8 items-center justify-center ${itemLayout} cursor-pointer rounded-[9px] border-0 px-1 max-[400px]:px-0.5 text-[11px] max-[400px]:text-[10px] ${active ? "bg-white font-semibold text-[#078337]" : "bg-transparent text-[#68766c]"}`} type="button" aria-label={isCustom ? active ? "Período personalizado" : "Personalizado" : undefined} aria-pressed={active} onClick={() => {
                  setPeriod(id);
                  if (id === "custom" && (!customStart || !customEnd)) {
                    setRangeError("Selecione uma data inicial e uma data final.");
                  } else {
                    setRangeError("");
                  }
                }}>
                  {isCustom ? <><AppIcon name="calendar" className="size-4 shrink-0" />{active && <span className="whitespace-nowrap">Período personalizado</span>}</> : label}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3.5 text-[10px] text-[#68766c] max-[1120px]:w-full max-[1120px]:justify-end max-[400px]:flex-col max-[400px]:items-start max-[400px]:gap-2">
            {period !== "custom" && <span>{periodLabels[period]}</span>}
            {period !== "total" && (
              <div className="flex min-h-10 flex-wrap items-center gap-2.5 rounded-[11px] border border-[#e0e8df] bg-white px-2 text-[#68766c] max-[1120px]:w-full max-[1120px]:justify-between">
                {period === "custom" ? (
                  <>
                    <label className="flex items-center gap-1 whitespace-nowrap text-[9px]">De
                      <input className="w-[112px] rounded-md border border-[#e0e8df] bg-white px-1.5 py-1 text-[10px] text-[#243027]" type="date" aria-label="Data inicial" value={customStart} min={customEnd ? shiftDate(customEnd, -29) : undefined} max={customEnd || undefined} onChange={(event) => handleCustomDate("start", event.target.value)} />
                    </label>
                    <label className="flex items-center gap-1 whitespace-nowrap text-[9px]">Até
                      <input className="w-[112px] rounded-md border border-[#e0e8df] bg-white px-1.5 py-1 text-[10px] text-[#243027]" type="date" aria-label="Data final" value={customEnd} min={customStart || undefined} max={customStart ? shiftDate(customStart, 29) : undefined} onChange={(event) => handleCustomDate("end", event.target.value)} />
                    </label>
                    <button className="rounded-md px-1.5 py-1 text-[10px] font-medium text-[#078337] hover:bg-[#f0f4ef]" type="button" onClick={() => { setCustomStart(""); setCustomEnd(""); setRangeError(""); }}>Limpar</button>
                  </>
                ) : (
                  <>
                    <button className="grid size-[22px] place-items-center" type="button" aria-label="Período anterior" onClick={() => stepDate(-1)}><AppIcon name="chevron-left" className="size-4" /></button>
                    <strong className="min-w-[94px] whitespace-nowrap text-center text-[11px] font-medium text-[#243027]">{formatRange(period, anchorDate)}</strong>
                    <button className="grid size-[22px] place-items-center" type="button" aria-label="Próximo período" onClick={() => stepDate(1)}><AppIcon name="chevron-right" className="size-4" /></button>
                  </>
                )}
              </div>
            )}
            {period === "custom" && rangeError && <p className="basis-full text-right text-[10px] leading-4 text-[#b42318]" role="alert">{rangeError}</p>}
            {period === "custom" && customStart && customEnd && !rangeError && daysBetween(customStart, customEnd) <= 30 && <strong className="basis-full text-right text-[11px] text-[#243027]">{formatCustomRange(customStart, customEnd)}</strong>}
          </div>
        </div>

        <section className="mb-[22px] grid grid-cols-3 gap-5 max-[1100px]:gap-3 max-[900px]:grid-cols-2 max-[640px]:grid-cols-1" aria-label="Resumo acadêmico">
          {[
            ["Tempo de estudo", "10h 00min", "+12% em relação ao período anterior"],
            ["Sessões concluídas", "9", "Mantenha seu ritmo de estudos"],
            ["Questões resolvidas", "80", "64 acertos · 80% de precisão"],
          ].map(([label, value, detail]) => (
            <article key={label} className="rounded-2xl border border-[#e0e8df] bg-white p-5">
              <p className="text-xs text-[#68766c]">{label}</p><strong className="mt-2 block text-[26px] font-bold">{value}</strong><span className="mt-1 block text-[10px] text-[#078337]">{detail}</span>
            </article>
          ))}
        </section>

        <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(260px,.9fr)] items-start gap-5 max-[1000px]:grid-cols-1">
          <section className="min-w-0 rounded-[17px] border border-[#e0e8df] bg-white p-[21px] max-[400px]:p-3" aria-labelledby="study-time-heading">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h2 id="study-time-heading" className="text-lg font-medium">Seu tempo de estudo</h2><p className="mt-1 text-[10px] text-[#68766c]">Horas dedicadas por dia · Semana selecionada</p></div>
              <span className="rounded-[10px] bg-[#dcfce7] px-3 py-2 text-right"><strong className="block text-lg text-[#078337]">10h</strong><small className="text-[9px] text-[#68766c]">nesta semana</small></span>
            </div>
            <div className="mt-[22px] flex h-[210px]" role="img" aria-label="Tempo de estudo por dia, de segunda a domingo">
              <div className="flex w-[35px] shrink-0 flex-col justify-between pb-7 text-[9px] text-[#718077]"><span>2h</span><span>1h</span><span>0</span></div>
              <div className="relative mb-7 min-w-0 flex-1">
                <div className="absolute inset-x-0 top-0 h-px bg-[#e1e9e0]" /><div className="absolute inset-x-0 top-1/2 h-px bg-[#e1e9e0]" /><div className="absolute inset-x-0 bottom-0 h-px bg-[#e1e9e0]" />
                <div className="absolute inset-0 grid grid-cols-7 gap-4 max-[640px]:gap-1">
                  {chartDays.map(({ day, short, value, height }) => (
                    <div className="relative flex min-w-0 flex-col items-center justify-end" key={day}>
                      <span className="absolute bottom-[calc(100%+3px)] whitespace-nowrap text-[9px] font-semibold text-[#078337]">{value}</span>
                      <div className="z-[1] w-[min(40px,68%)] rounded-t-md bg-[#12a34a]" style={{ height }} />
                      <span className="absolute top-[calc(100%+13px)] whitespace-nowrap text-[9px] text-[#718077] max-[400px]:hidden">{day}</span><span className="absolute top-[calc(100%+13px)] hidden text-[8px] text-[#718077] max-[400px]:block">{short}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <h3 className="mt-5 text-sm font-semibold">Tempo por disciplina e atividade</h3>
            <div className="mt-[17px] w-full overflow-x-auto">
              <table className="w-full min-w-[570px] border-collapse text-left">
                <thead><tr className="h-9 bg-[#f7faf7] text-[8px] font-medium text-[#68766c]"><th className="pl-3">DISCIPLINA</th><th className="text-right">QUESTÕES</th><th className="text-right">VIDEOAULAS</th><th className="text-right">LEITURA / REVISÃO</th><th className="text-right">TOTAL</th></tr></thead>
                <tbody>{disciplineRows.map(([subject, teacher, questions, videos, reading, total]) => <tr key={subject}><td className="h-[62px] border-b border-[#e0e8df] pl-3 pr-2.5"><strong className="block text-[10px]">{subject}</strong><small className="mt-1 block text-[9px] text-[#68766c]">{teacher}</small></td><td className="border-b border-[#e0e8df] px-2.5 text-right text-[10px]">{questions}</td><td className="border-b border-[#e0e8df] px-2.5 text-right text-[10px]">{videos}</td><td className="border-b border-[#e0e8df] px-2.5 text-right text-[10px]">{reading}</td><td className="border-b border-[#e0e8df] px-2.5 text-right text-[10px] font-semibold text-[#078337]">{total}</td></tr>)}</tbody>
              </table>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-5">
            <section className="rounded-[17px] border border-[#e0e8df] bg-white p-[21px]" aria-labelledby="activities-heading">
              <h2 id="activities-heading" className="text-lg font-medium">Atividades realizadas</h2><p className="mt-1 text-[10px] text-[#68766c]">Distribuição do tempo de estudo</p>
              {[
                ["Resolução de questões", "4h 00min", 40],
                ["Videoaulas", "3h 30min", 35],
                ["Leitura / revisão", "2h 30min", 25],
              ].map(([label, duration, width]) => <div className="mt-5" key={label}><div className="flex items-center gap-2 text-[10px]"><span>{label}</span><strong className="ml-auto">{duration}</strong></div><div className="mt-2 h-[7px] overflow-hidden rounded-lg bg-[#f0f4ef]"><div className="h-full rounded-lg bg-[#12a34a]" style={{ width: `${width}%` }} /></div><span className="mt-1 block text-right text-[8px] text-[#68766c]">{width}%</span></div>)}
            </section>
            <section className="rounded-[17px] border border-[#e0e8df] bg-white p-[21px]" aria-label="Sessões recentes">
              <h2 className="text-lg font-medium">Sessões recentes</h2>
              <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[420px] text-left text-[10px]"><thead className="bg-[#f7faf7] text-[8px] text-[#68766c]"><tr><th className="p-2">DATA</th><th>DISCIPLINA</th><th>ATIVIDADE</th><th className="text-right">TEMPO</th></tr></thead><tbody>{sessions.slice(0, 4).map(([date, subject, activity, , duration]) => <tr key={`${date}-${subject}`} className="border-b border-[#e0e8df]"><td className="p-2 text-[#68766c]">{date}</td><td>{subject}</td><td>{activity}</td><td className="text-right">{duration}</td></tr>)}</tbody></table></div>
            </section>
          </div>

          <section className="col-span-full min-w-0 rounded-[17px] border border-[#e0e8df] bg-white p-[21px] max-[760px]:col-auto max-[400px]:p-3" aria-labelledby="accuracy-heading">
            <div className="flex flex-wrap items-start justify-between gap-4"><div><h2 id="accuracy-heading" className="text-lg font-normal">Precisão das questões por disciplina</h2><p className="mt-1 text-[10px] text-[#68766c]">Percentual de acertos nas questões resolvidas · Semana selecionada</p></div><div className="rounded-[10px] bg-[#dcfce7] px-3 py-2 text-right"><strong className="block text-lg text-[#078337]">80%</strong><span className="text-[9px] text-[#68766c]">64 de 80 acertos</span></div></div>
            <div className="mt-5 grid gap-4">{questionAccuracy.map(({ subject, correct, accuracy }) => <div className="grid grid-cols-[minmax(100px,150px)_minmax(0,1fr)_auto] items-center gap-4 max-[400px]:grid-cols-[minmax(0,1fr)_auto] max-[400px]:gap-x-3 max-[400px]:gap-y-2" key={subject}><strong className="text-[11px]">{subject}</strong><div className="h-2 overflow-hidden rounded-full bg-[#f0f4ef] max-[400px]:col-span-2 max-[400px]:row-start-2"><div className="h-full rounded-full bg-[#12a34a]" style={{ width: `${accuracy}%` }} role="progressbar" aria-label={`${subject}: ${accuracy}% de acertos`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={accuracy} /></div><span className="whitespace-nowrap text-right text-[10px] text-[#68766c]">{correct} <strong className="ml-1 text-[#078337]">{accuracy}%</strong></span></div>)}</div>
          </section>
        </div>
    </main>
  );
}
