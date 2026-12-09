"use client";

import Link from "next/link";
import { ThemeToggle } from "../../components/header";
import { BrandLogo } from "../../components/brand-logo";
import { AppIcon } from "../../components/app-icon";
import LoginForm from "../../components/login-form";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen w-full min-w-0 overflow-x-clip bg-[#f8faf7] font-[Inter,ui-sans-serif,system-ui] text-[#17251b] lg:h-screen lg:min-h-0 lg:grid-rows-[minmax(0,1fr)] lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1fr)] min-[1280px]:grid-cols-[650px_minmax(0,790px)] min-[1280px]:justify-center">
      <aside className="flex min-w-0 min-h-[760px] flex-col justify-between bg-[#dcfce7] px-6 py-8 sm:px-10 lg:min-h-0 lg:px-12 lg:py-6 min-[1280px]:px-16">
        <Link href="/" aria-label="AcademyX, página inicial">
          <BrandLogo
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
                <AppIcon name="book" className="size-6" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[#17251b]">Cada passo conta.</h2>
                <p className="mt-0.5 text-xs text-[#748078]">Uma jornada de aprendizado contínuo</p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                { label: "Estude", icon: <AppIcon name="book" className="size-6" /> },
                { label: "Pergunte", icon: <AppIcon name="chat" className="size-6" /> },
                { label: "Evolua", icon: <AppIcon name="trophy" className="size-6 text-amber-500" /> },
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
            <h2 className="text-[28px] font-semibold leading-tight tracking-[-0.035em]">Acesse a AcademyX.</h2>
            <p className="text-[13px] leading-[1.45] text-[#69776d]">Entre ou crie uma conta com seu e-mail.</p>
          </div>
          <LoginForm />
          <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#f7faf7] px-3 py-3 text-[#15803d]">
            <AppIcon name="shield" className="mt-0.5 size-[17px] shrink-0" />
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
