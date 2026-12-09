"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../lib/supabase/client";

function getSafeDestination(value: string | null) {
  return value === "/auth/update-password" ? value : "/student/dashboard";
}

export default function AuthCallbackPage() {
  const router = useRouter();
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");

    if (!code) {
      setFeedback(
        params.get("error_description") ??
          "O link de autenticação está inválido ou expirou. Solicite um novo link.",
      );
      return () => {
        active = false;
      };
    }

    void (async () => {
      try {
        const { error } = await createClient().auth.exchangeCodeForSession(code);
        if (error) throw error;
        if (active) router.replace(getSafeDestination(params.get("next")));
      } catch (error) {
        if (active) {
          setFeedback(
            error instanceof Error
              ? error.message
              : "Não foi possível concluir a autenticação.",
          );
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <main className="grid min-h-screen place-items-center bg-[#f8faf7] px-5 font-[Inter,ui-sans-serif,system-ui] text-[#17251b]">
      <section className="w-full max-w-md rounded-2xl border border-[#e1e9e0] bg-white p-8 text-center">
        <h1 className="text-xl font-semibold">Confirmando seu acesso</h1>
        {feedback ? (
          <>
            <p className="mt-4 text-sm text-red-700" role="alert">{feedback}</p>
            <Link className="mt-6 inline-block text-sm font-semibold text-green-700 hover:underline" href="/login">
              Voltar ao login
            </Link>
          </>
        ) : (
          <p className="mt-3 text-sm text-[#68766c]" aria-live="polite">
            Aguarde enquanto validamos o link enviado por e-mail...
          </p>
        )}
      </section>
    </main>
  );
}
