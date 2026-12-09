"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppIcon, type AppIconName } from "./app-icon";
import { clearCurrentUser } from "../state/auth-state";
import { BrandLogo } from "./brand-logo";
import type { AuthenticatedUser } from "../types/auth";

type StudentPage = "dashboard" | "focus" | "discipline" | "ranking";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setIsDark(localStorage.getItem("academyx-theme") === "dark");
    } catch {
      // Theme remains available for the current page when storage is unavailable.
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;

    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    try {
      localStorage.setItem("academyx-theme", isDark ? "dark" : "light");
    } catch {
      // Theme remains active for the current page when storage is unavailable.
    }
  }, [isDark, ready]);

  return (
    <label className="flex min-h-7 cursor-pointer items-center gap-2.5 border-b border-[#e0e8df] pb-3 text-[11px] max-[640px]:w-full max-[640px]:justify-center max-[640px]:gap-2 max-[640px]:pb-2">
      <AppIcon name={isDark ? "moon" : "sun"} className="size-4 shrink-0" />
      <span className="max-[640px]:hidden">{isDark ? "Tema escuro" : "Tema claro"}</span>
      <input
        className="peer sr-only"
        type="checkbox"
        checked={isDark}
        onChange={(event) => setIsDark(event.target.checked)}
        aria-label={isDark ? "Ativar tema claro" : "Ativar tema escuro"}
      />
      <span
        className="relative ml-auto inline-flex h-4 w-7 shrink-0 rounded-full bg-[#d5dfd5] transition-colors after:absolute after:left-[2px] after:top-[2px] after:size-3 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-[#8b5cf6] peer-checked:after:translate-x-3 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#8b5cf6] max-[640px]:ml-0"
        aria-hidden="true"
      />
    </label>
  );
}

export function StudentSidebar({ activePage }: { activePage: StudentPage }) {
  const router = useRouter();
  const links: { page: StudentPage; label: string; icon: AppIconName }[] = [
    { page: "dashboard", label: "Dashboard", icon: "grid" },
    { page: "focus", label: "Foco", icon: "timer" },
    { page: "discipline", label: "Disciplinas", icon: "book" },
    { page: "ranking", label: "Ranking", icon: "trophy" },
  ];

  const signOut = async () => {
    try {
      await clearCurrentUser();
      router.replace("/login");
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Não foi possível encerrar a sessão.");
    }
  };

  return (
    <aside
      className="fixed inset-y-0 left-0 z-20 flex w-[232px] flex-col overflow-y-auto border-r border-[#e0e8df] bg-white px-[17px] py-[25px] max-[760px]:w-[190px] max-[760px]:px-3 max-[640px]:w-16 max-[640px]:items-center max-[640px]:px-1.5 max-[640px]:py-3"
      aria-label="Navegação principal"
    >
      <Link
        className="mb-[34px] flex h-[52px] items-center max-[640px]:mb-5 max-[640px]:h-10"
        href="/student/dashboard"
        aria-label="AcademyX, dashboard"
      >
        <BrandLogo
          className="h-[52px] w-[196px] object-contain object-left max-[760px]:w-[165px]"
          wrapperClassName="max-[640px]:hidden"
          alt="AcademyX — Aprender é avançar"
        />
        <BrandLogo markOnly alt="AcademyX" />
      </Link>

      <div className="mb-2 mt-[29px] text-[9px] font-semibold text-[#68766c] max-[640px]:hidden">
        ESPAÇO DE APRENDIZAGEM
      </div>
      <nav className="grid w-full gap-1 max-[640px]:mt-3">
        {links.map(({ page, label, icon }) => {
          const active = activePage === page;
          return (
            <Link
              key={page}
              className={`flex h-[45px] items-center gap-[11px] rounded-[10px] px-[11px] text-xs transition-colors max-[640px]:justify-center max-[640px]:px-0 ${
                active
                  ? "bg-[#dcfce7] font-semibold text-[#078337]"
                  : "text-[#68766c] hover:bg-[#f3f6f3] hover:text-green-800"
              }`}
              href={`/student/${page}`}
              aria-current={active ? "page" : undefined}
              aria-label={label}
            >
              <AppIcon name={icon} className="size-[19px] shrink-0" />
              <span className="max-[640px]:hidden">{label}</span>
            </Link>
          );
        })}
        <a
          className="flex h-[45px] items-center gap-[11px] rounded-[10px] px-[11px] text-xs text-[#68766c] transition-colors hover:bg-[#f3f6f3] hover:text-green-800 max-[640px]:justify-center max-[640px]:px-0"
          href="#"
          aria-disabled="true"
          aria-label="Fórum de dúvidas"
          onClick={(event) => event.preventDefault()}
        >
          <AppIcon name="chat" className="size-[19px] shrink-0" />
          <span className="max-[640px]:hidden">Fórum de dúvidas</span>
        </a>
      </nav>

      <div className="mt-[21px] grid gap-[5px] rounded-2xl border border-[#e0e8df] p-[15px] max-[640px]:hidden">
        <strong className="text-[11px] font-semibold">Área do aluno</strong>
        <span className="text-[10px] text-[#68766c]">Estude, avance e conquiste XP.</span>
      </div>

      <div className="mt-auto grid gap-[13px] text-[11px] text-[#68766c] max-[640px]:w-full max-[640px]:justify-items-center">
        <ThemeToggle />
        <a
          className="cursor-pointer text-inherit hover:text-green-800 hover:underline max-[640px]:hidden"
          href="#"
          aria-disabled="true"
          onClick={(event) => event.preventDefault()}
        >
          Central de ajuda
        </a>
        <button
          className="cursor-pointer border-0 bg-transparent p-0 text-left text-inherit hover:text-green-800 hover:underline max-[640px]:hidden"
          type="button"
          onClick={signOut}
        >
          Sair da conta
        </button>
        <button
          className="hidden cursor-pointer border-0 bg-transparent p-0 text-[#68766c] max-[640px]:block"
          type="button"
          aria-label="Sair da conta"
          onClick={signOut}
        >
          <AppIcon name="logout" className="size-[19px] shrink-0" />
        </button>
        <small className="mt-[5px] text-[9px] max-[640px]:hidden">
          AcademyX © 2026 · Feito para evoluir
        </small>
      </div>
    </aside>
  );
}

export function StudentHeader({
  pageLabel,
  user,
}: {
  pageLabel: string;
  user: AuthenticatedUser | null;
}) {
  const name = user?.name ?? "Aluno";
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="z-10 flex h-[88px] min-h-[88px] items-center justify-between gap-6 border-b border-[#e2e9e1] bg-white px-8 max-[1100px]:px-4 max-[760px]:h-[70px] max-[760px]:min-h-[70px] max-[760px]:gap-3 max-[760px]:px-4 max-[640px]:h-14 max-[640px]:min-h-14 max-[640px]:px-3">
      <div className="whitespace-nowrap text-xs max-[640px]:hidden">
        Aluno / {pageLabel}
      </div>
      <div className="flex items-center gap-[23px] max-[760px]:gap-[9px]">
        <label className="flex h-10 w-[308px] items-center gap-2.5 rounded-[11px] border border-[#e0e8df] bg-[#f8faf7] px-[11px] text-[#68766c] max-[1100px]:w-[min(210px,34vw)]">
          <span className="pointer-events-none">
            <AppIcon name="search" className="size-[17px] shrink-0" />
          </span>
          <input
            className="w-full min-w-0 bg-transparent text-xs text-[#19241c] outline-none placeholder:text-[#68766c]"
            type="search"
            placeholder="Buscar na plataforma..."
            aria-label="Buscar na plataforma"
          />
        </label>
        <button
          className="grid h-8 w-[30px] cursor-pointer place-items-center border-0 border-r border-[#e0e8df] bg-transparent pr-[18px] text-[#68766c] max-[760px]:hidden"
          type="button"
          aria-label="Notificações"
        >
          <AppIcon name="bell" className="size-[21px] shrink-0" />
        </button>
        <Link href="/account" className="flex items-center gap-2.5 whitespace-nowrap" aria-label="Gerenciar meu perfil">
          <span className="grid size-9 place-items-center rounded-full bg-[#dcfce7] text-[10px] font-semibold text-[#078337]">
            {initials}
          </span>
          <span className="max-[760px]:hidden">
            <strong className="block text-[11px] font-semibold">{name}</strong>
            <small className="mt-0.5 block text-[9px] text-[#68766c]">
              Aluno
            </small>
          </span>
        </Link>
      </div>
    </header>
  );
}
