"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { clearCurrentUser, getCurrentUser } from "../../state/auth-state.js";
import type { AuthenticatedUser } from "../../types/auth";

export default function ProfileDashboard({
  profile,
}: {
  profile: "teacher" | "admin";
}) {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const roleLabel = profile === "teacher" ? "Professor" : "Administrador";
  const title =
    profile === "teacher" ? "Área do professor" : "Área administrativa";

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (currentUser?.role !== profile) {
      const homePath =
        currentUser?.role === "student"
          ? "/student/dashboard"
          : currentUser?.role === "teacher"
            ? "/teacher/dashboard"
            : currentUser?.role === "admin"
              ? "/admin/dashboard"
              : "/login";
      router.replace(homePath);
      return;
    }
    setUser(currentUser);
  }, [profile, router]);

  const signOut = () => {
    clearCurrentUser();
    router.replace("/login");
  };

  if (!user) return <main className="min-h-screen bg-[#f8faf7]" aria-busy="true" />;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8faf7] px-5 py-10 font-[Inter,ui-sans-serif,system-ui] text-[#17251b]">
      <section className="w-full max-w-lg rounded-2xl border border-[#e1e9e0] bg-white p-8 shadow-[0_8px_30px_rgba(23,37,27,0.025)]">
        <img
          src="/academyx/logo.svg"
          alt="AcademyX"
          className="mb-10 h-10 w-[196px] object-contain object-left"
        />
        <p className="text-xs font-semibold uppercase tracking-[0.04em] text-green-700">
          {roleLabel}
        </p>
        <h1 className="mt-2 text-2xl font-semibold">{title}</h1>
        <p className="mt-3 text-sm text-[#69776d]">
          Olá, {user.name}. Seu acesso foi autenticado com o perfil de{" "}
          {roleLabel.toLowerCase()}.
        </p>
        <button
          className="mt-8 h-11 cursor-pointer rounded-[10px] bg-[#16a34a] px-5 text-sm font-semibold text-white transition hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
          type="button"
          onClick={signOut}
        >
          Sair
        </button>
      </section>
    </main>
  );
}
