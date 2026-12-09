"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { clearCurrentUser, getCurrentUser } from "../../state/auth-state";
import { publicAssetPath } from "../../lib/base-path";
import type { AuthenticatedUser } from "../../types/auth";

export default function ProfileDashboard({
  profile,
}: {
  profile: "teacher" | "admin";
}) {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [feedback, setFeedback] = useState("");
  const roleLabel = profile === "teacher" ? "Professor" : "Administrador";
  const title =
    profile === "teacher" ? "Área do professor" : "Área administrativa";

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((currentUser) => {
        if (!active) return;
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
      })
      .catch(() => {
        if (active) router.replace("/login?error=profile");
      });

    return () => {
      active = false;
    };
  }, [profile, router]);

  const signOut = async () => {
    try {
      await clearCurrentUser();
      router.replace("/login");
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Não foi possível encerrar a sessão.");
    }
  };

  if (!user) return <main className="min-h-screen bg-[#f8faf7]" aria-busy="true" />;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8faf7] px-5 py-10 font-[Inter,ui-sans-serif,system-ui] text-[#17251b]">
      <section className="w-full max-w-lg rounded-2xl border border-[#e1e9e0] bg-white p-8 shadow-[0_8px_30px_rgba(23,37,27,0.025)]">
        <img
          src={publicAssetPath("/logo.svg")}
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
        <Link className="mt-6 inline-block text-sm font-semibold text-green-700 hover:underline" href="/account">
          Gerenciar meu perfil
        </Link>
        <button
          className="mt-8 block h-11 cursor-pointer rounded-[10px] bg-[#16a34a] px-5 text-sm font-semibold text-white transition hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
          type="button"
          onClick={signOut}
        >
          Sair
        </button>
        {feedback && <p className="mt-3 text-xs text-red-700" role="alert">{feedback}</p>}
      </section>
    </main>
  );
}
