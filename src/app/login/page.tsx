"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "../../components/header";
import LoginForm from "../../components/login-form";
import { getCurrentUser } from "../../state/auth-state.js";

export default function LoginPage() {
  const router = useRouter();

  useEffect(() => {
    const role = getCurrentUser()?.role;
    if (role === "student") router.replace("/student/dashboard");
    else if (role === "teacher") router.replace("/teacher/dashboard");
    else if (role === "admin") router.replace("/admin/dashboard");
  }, [router]);

  return (
    <main id="app" className="grid min-h-screen w-full min-w-0 overflow-x-clip bg-[#f8faf7] font-[Inter,ui-sans-serif,system-ui] text-[#17251b] lg:h-screen lg:min-h-0 lg:grid-rows-[minmax(0,1fr)] lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1fr)] min-[1280px]:grid-cols-[650px_minmax(0,790px)] min-[1280px]:justify-center">
      <aside className="flex min-w-0 min-h-[760px] flex-col justify-between bg-[#dcfce7] px-6 py-8 sm:px-10 lg:min-h-0 lg:px-12 lg:py-6 min-[1280px]:px-16">
        <Link href="/" aria-label="AcademyX, página inicial">
          <img
            src="/academyx/logo.svg"
            alt="AcademyX — Aprender é avançar"
            className="h-10 w-[196px] object-contain object-left"
          />
        </Link>
        <div className="mx-auto flex w-full max-w-[522px] flex-col gap-5 py-10 lg:gap-4 lg:py-0">
          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-green-700">
              AcademyX · 2026
            </p>
            <h1 className="max-w-[522px] text-[clamp(2.25rem,4vw,2.875rem)] font-bold leading-[1.15] tracking-[-0.045em] text-[#17251b]">
              Seu próximo avanço começa aqui.
            </h1>
            <p className="max-w-[522px] text-base leading-[1.45] text-[#66766b]">
              Aprenda com propósito, compartilhe dúvidas e transforme constância em conquistas.
            </p>
          </div>
          <section className="min-h-[298px] w-full min-w-0 rounded-2xl border border-[#d8e8dc] bg-white p-7" aria-label="Como a AcademyX ajuda você">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-[#dcfce7] text-green-600">
                <BookIcon />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[#17251b]">Cada passo conta.</h2>
                <p className="mt-0.5 text-xs text-[#748078]">Uma jornada de aprendizado contínuo</p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                { label: "Estude", icon: <BookIcon /> },
                { label: "Pergunte", icon: <ChatIcon /> },
                { label: "Evolua", icon: <TrophyIcon /> },
              ].map(({ label, icon }) => (
                <div key={label} className="flex h-[82px] flex-col items-center justify-center gap-2 rounded-xl bg-[#f7faf7] text-green-600">
                  {icon}
                  <span className="text-[11px] font-semibold text-[#26352a]">{label}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex w-full min-w-0 flex-col items-start gap-2 border-t border-[#e4eae2] pt-4 sm:flex-row sm:items-center sm:gap-3">
              <svg className="h-9 w-[100px] shrink-0 text-green-600 sm:w-[132px]" viewBox="0 0 132 38" fill="none" aria-hidden="true">
                <path d="m2 33 27-9 25 4 26-20 25 6L130 2" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#26352a]">Pequenos passos. Impacto real.</p>
                <p className="mt-0.5 text-[10px] text-[#748078]">Seu conhecimento cresce a cada encontro.</p>
              </div>
            </div>
          </section>
        </div>
        <p className="text-[10px] text-[#718077]">AcademyX © 2026 · Feito para evoluir</p>
      </aside>
      <section className="flex min-w-0 min-h-[680px] flex-col items-center justify-center gap-8 bg-[#f8faf7] px-5 py-12 sm:px-8 lg:min-h-0 lg:gap-4 lg:py-6" aria-label="Acesso à AcademyX">
        <div className="w-full max-w-[452px] rounded-2xl border border-[#e1e9e0] bg-white p-6 shadow-[0_8px_30px_rgba(23,37,27,0.025)] sm:p-8 lg:p-6">
          <div className="mb-6 flex flex-col gap-2">
            <h2 className="text-[28px] font-semibold leading-tight tracking-[-0.035em]">Bom ter você de volta.</h2>
            <p className="text-[13px] leading-[1.45] text-[#69776d]">Entre na AcademyX com o seu e-mail.</p>
          </div>
          <LoginForm />
          <div className="mt-5 flex min-h-[17px] items-center justify-center gap-3 text-xs">
            <a href="#cadastrar" className="font-semibold text-[#15803d] hover:text-green-800 hover:underline">Cadastrar-se</a>
          </div>
          <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#f7faf7] px-3 py-3 text-[#15803d]">
            <ShieldIcon />
            <p className="text-[10px] leading-[1.5] text-[#68766c]">
              Você é livre para escolher suas disciplinas e organizar seu tempo da maneira que preferir. Não é necessário limitar seu número de matérias.
            </p>
          </div>
        </div>
        <div className="flex w-full max-w-[452px] flex-col items-center gap-3">
          <p className="cursor-pointer text-center text-[11px] text-[#718077] hover:text-green-800 hover:underline">Precisa de ajuda?</p>
          <ThemeToggle />
        </div>
      </section>
    </main>
  );
}

function BookIcon() {
  return <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 7v14m0-14C10.5 5.5 8.5 5 3 5v14c5.5 0 7.5.5 9 2m0-14c1.5-1.5 3.5-2 9-2v14c-5.5 0-7.5.5-9 2" /></svg>;
}

function ChatIcon() {
  return <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.5a7.5 7.5 0 0 1-8 7.5 8.5 8.5 0 0 1-4-.9L3 20l1.8-4.2A7 7 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s9 2.9 9 7Z" /></svg>;
}

function TrophyIcon() {
  return <svg className="size-6 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 21h8m-4-4v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 7H4v2a4 4 0 0 0 4 4m9-6h3v2a4 4 0 0 1-4 4" /></svg>;
}

function ShieldIcon() {
  return <svg className="mt-0.5 size-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></svg>;
}
