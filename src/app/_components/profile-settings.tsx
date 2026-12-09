"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deleteAccount, updateProfile } from "../../services/api-service";
import { getCurrentUser } from "../../state/auth-state";
import { publicAssetPath } from "../../lib/base-path";
import type { AuthenticatedUser } from "../../types/auth";

export default function ProfileSettings() {
  const router = useRouter();
  const [profile, setProfile] = useState<AuthenticatedUser | null>(null);
  const [name, setName] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const roleLabel = profile?.role === "student"
    ? "Aluno"
    : profile?.role === "teacher"
      ? "Professor"
      : "Administrador";

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((currentUser) => {
        if (!active) return;
        if (!currentUser) {
          router.replace("/login");
          return;
        }
        setProfile(currentUser);
        setName(currentUser.name);
      })
      .catch((error: unknown) => {
        if (active) {
          setFeedback(error instanceof Error ? error.message : "Não foi possível carregar seu perfil.");
        }
      });

    return () => {
      active = false;
    };
  }, [router]);

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedName = name.trim();
    if (normalizedName.length < 2 || normalizedName.length > 120) {
      setFeedback("Informe um nome com 2 a 120 caracteres.");
      return;
    }

    setIsSaving(true);
    setFeedback("");
    try {
      const updatedProfile = await updateProfile(normalizedName);
      setProfile(updatedProfile);
      setName(updatedProfile.name);
      setFeedback("Perfil atualizado.");
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Não foi possível atualizar seu perfil.");
    } finally {
      setIsSaving(false);
    }
  };

  const removeAccount = async () => {
    if (!window.confirm("Excluir sua conta permanentemente? Esta ação não pode ser desfeita.")) return;
    setFeedback("");
    try {
      await deleteAccount();
      router.replace("/login");
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Não foi possível excluir sua conta.");
    }
  };

  if (!profile) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f8faf7] px-5">
        {feedback ? (
          <p className="text-sm text-red-700" role="alert">{feedback}</p>
        ) : (
          <p className="text-sm text-[#68766c]" aria-busy="true">Carregando perfil...</p>
        )}
      </main>
    );
  }

  return (
    <main className="flex min-h-screen justify-center bg-[#f8faf7] px-5 py-10 font-[Inter,ui-sans-serif,system-ui] text-[#17251b]">
      <section className="h-fit w-full max-w-lg rounded-2xl border border-[#e1e9e0] bg-white p-8">
        <Link href={profile.role === "student" ? "/student/dashboard" : `/${profile.role}/dashboard`}>
          <img src={publicAssetPath("/logo.svg")} alt="AcademyX" className="mb-9 h-10 w-[196px]" />
        </Link>
        <p className="text-xs font-semibold uppercase tracking-wide text-green-700">Minha conta</p>
        <h1 className="mt-2 text-2xl font-semibold">Perfil</h1>
        <form className="mt-7 grid gap-5" onSubmit={save}>
          <label className="grid gap-2 text-xs font-semibold" htmlFor="profile-name">
            Nome completo
            <input
              id="profile-name"
              className="h-12 rounded-[10px] border border-[#e4eae2] bg-[#f8faf7] px-3 text-sm font-normal"
              autoComplete="name"
              required
              minLength={2}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label className="grid gap-2 text-xs font-semibold" htmlFor="profile-email">
            E-mail
            <input
              id="profile-email"
              className="h-12 rounded-[10px] border border-[#e4eae2] bg-[#f0f4ef] px-3 text-sm font-normal text-[#68766c]"
              type="email"
              value={profile.email}
              readOnly
            />
          </label>
          <p className="text-xs text-[#68766c]">Função: {roleLabel}</p>
          <button
            className="h-11 rounded-[10px] bg-[#16a34a] text-sm font-semibold text-white disabled:opacity-70"
            type="submit"
            disabled={isSaving}
          >
            {isSaving ? "Salvando..." : "Salvar alterações"}
          </button>
        </form>
        {feedback && <p className="mt-4 text-xs text-[#536259]" role="status">{feedback}</p>}
        <div className="mt-8 border-t border-[#e4eae2] pt-5">
          <h2 className="text-sm font-semibold text-red-800">Excluir conta</h2>
          <p className="mt-1 text-xs text-[#68766c]">Seus dados de perfil serão removidos permanentemente.</p>
          <button
            className="mt-4 h-10 rounded-[10px] border border-red-300 px-4 text-xs font-semibold text-red-700 hover:bg-red-50"
            type="button"
            onClick={removeAccount}
          >
            Excluir minha conta
          </button>
        </div>
      </section>
    </main>
  );
}
