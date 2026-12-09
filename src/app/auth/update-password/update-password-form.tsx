"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../lib/supabase/client";
import { getCurrentUser } from "../../../state/auth-state";
import { homePathFor } from "../../../services/api-service";

export default function UpdatePasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((user) => {
        if (!active) return;
        if (!user) {
          router.replace("/login");
          return;
        }
        setIsAuthorized(true);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setFeedback(error instanceof Error ? error.message : "Não foi possível validar sua sessão.");
      });

    return () => {
      active = false;
    };
  }, [router]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setFeedback("");

    try {
      const { error } = await createClient().auth.updateUser({ password });
      if (error) throw error;
      const user = await getCurrentUser();
      if (!user) throw new Error("Não foi possível carregar seu perfil.");
      router.replace(homePathFor(user.role));
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Não foi possível atualizar a senha.");
      setIsSubmitting(false);
    }
  };

  if (!isAuthorized) {
    return feedback ? (
      <p className="text-xs text-red-700" role="alert">{feedback}</p>
    ) : (
      <p className="text-xs text-[#68766c]" aria-busy="true">Validando sua sessão...</p>
    );
  }

  return (
    <form className="grid gap-4" onSubmit={submit}>
      <label className="grid gap-2 text-xs font-semibold" htmlFor="new-password">
        Nova senha
        <input
          id="new-password"
          className="h-12 rounded-[10px] border border-[#e4eae2] bg-[#f8faf7] px-3 text-xs font-normal"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      <button
        className="h-12 rounded-[10px] bg-[#16a34a] text-sm font-semibold text-white disabled:opacity-70"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Salvando..." : "Atualizar senha"}
      </button>
      {feedback && <p className="text-xs text-red-700" role="alert">{feedback}</p>}
    </form>
  );
}
