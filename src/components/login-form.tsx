"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  authenticate,
  homePathFor,
  register as registerUser,
  requestPasswordReset,
} from "../services/api-service";
import { getCurrentUser } from "../state/auth-state";

const loginSchema = z.object({
  name: z.string(),
  email: z.string().trim().email("Informe um e-mail válido."),
  password: z
    .string()
    .min(1, "Informe sua senha.")
    .min(8, "A senha deve ter pelo menos 8 caracteres."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginForm() {
  const router = useRouter();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [redirectTimer, setRedirectTimer] = useState<number | null>(null);
  const {
    register,
    handleSubmit,
    clearErrors,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { name: "", email: "", password: "" },
    mode: "onBlur",
  });

  useEffect(
    () => () => {
      if (redirectTimer !== null) window.clearTimeout(redirectTimer);
    },
    [redirectTimer],
  );

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((user) => {
        if (active && user) router.replace(homePathFor(user.role));
      })
      .catch((error: unknown) => {
        if (active) {
          setError("root.server", {
            type: "server",
            message: error instanceof Error ? error.message : "Não foi possível validar sua sessão.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [router, setError]);

  useEffect(() => {
    const error = new URLSearchParams(window.location.search).get("error");
    if (error === "profile") {
      setError("root.server", {
        type: "server",
        message: "Não foi possível carregar seu perfil. Confira a configuração da conta.",
      });
    } else if (error === "confirmation") {
      setError("root.server", {
        type: "server",
        message: "Não foi possível confirmar o acesso. Solicite um novo link de confirmação.",
      });
    }
  }, [setError]);

  const clearServerFeedback = () => {
    clearErrors("root.server");
    setFeedback("");
  };

  const onSubmit = async ({ name, email, password }: LoginFormValues) => {
    if (isRegistering) {
      const normalizedName = name.trim();
      if (normalizedName.length < 2 || normalizedName.length > 120) {
        setError("name", {
          type: "validate",
          message: "Informe um nome com 2 a 120 caracteres.",
        });
        return;
      }
    }

    setFeedback(isRegistering ? "Criando sua conta..." : "Validando suas credenciais...");

    try {
      if (isRegistering) {
        const result = await registerUser(name, email, password);
        if (result.confirmationRequired) {
          setFeedback("Conta criada. Verifique seu e-mail para confirmar o cadastro.");
          return;
        }
        if (!result.user) throw new Error("Não foi possível carregar o perfil criado.");
        setFeedback("Cadastro confirmado. Redirecionando...");
        const role = result.user.role;
        const timer = window.setTimeout(
          () => router.replace(homePathFor(role)),
          500,
        );
        setRedirectTimer(timer);
        return;
      }

      const user = await authenticate(email, password);
      setFeedback("Acesso confirmado. Redirecionando...");
      const timer = window.setTimeout(() => {
        router.replace(homePathFor(user.role));
      }, 500);
      setRedirectTimer(timer);
    } catch (error) {
      setFeedback("");
      setError("root.server", {
        type: "server",
        message:
          error instanceof Error ? error.message : "Não foi possível concluir a operação.",
      });
    }
  };

  const handlePasswordReset = async () => {
    const email = document.getElementById("email") as HTMLInputElement | null;
    const value = email?.value.trim();
    if (!value) {
      setFeedback("Informe seu e-mail para receber o link de recuperação.");
      return;
    }

    setFeedback("Enviando link de recuperação...");
    clearErrors("root.server");
    try {
      await requestPasswordReset(value);
      setFeedback("Se o e-mail estiver cadastrado, você receberá o link de recuperação.");
    } catch (error) {
      setFeedback("");
      setError("root.server", {
        type: "server",
        message: error instanceof Error ? error.message : "Não foi possível enviar o link.",
      });
    }
  };

  const toggleMode = () => {
    setIsRegistering((registering) => !registering);
    setFeedback("");
    clearErrors();
  };

  const emailErrorId = errors.email ? "email-error" : undefined;
  const passwordErrorId = errors.password ? "password-error" : undefined;

  return (
    <form
      className="flex flex-col gap-5 lg:gap-4"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
    >
      {isRegistering && (
        <label
          className="flex flex-col gap-2 text-xs font-semibold text-[#26352a]"
          htmlFor="name"
        >
          Nome completo
          <input
            id="name"
            autoComplete="name"
            placeholder="Seu nome"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
            className="h-12 rounded-[10px] border border-[#e4eae2] bg-[#f8faf7] px-[14px] text-xs font-normal text-[#26352a] outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            {...register("name", { onChange: clearServerFeedback })}
          />
          {errors.name && (
            <p id="name-error" className="text-[11px] font-normal text-red-700" role="alert">
              {errors.name.message}
            </p>
          )}
        </label>
      )}
      <label
        className="flex flex-col gap-2 text-xs font-semibold text-[#26352a]"
        htmlFor="email"
      >
        E-mail
        <span className="flex h-12 items-center gap-2.5 rounded-[10px] border border-[#e4eae2] bg-[#f8faf7] px-[14px] text-[#718077] transition focus-within:border-green-600 focus-within:ring-2 focus-within:ring-green-100">
          <svg
            className="size-[18px] shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
          </svg>
          <input
            id="email"
            type="email"
            autoComplete="username"
            placeholder="seu.email@email.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={emailErrorId}
            className="min-w-0 flex-1 bg-transparent text-xs font-normal text-[#26352a] outline-none placeholder:text-[#77847a]"
            {...register("email", { onChange: clearServerFeedback })}
          />
        </span>
        {errors.email && (
          <p
            id="email-error"
            className="text-[11px] font-normal text-red-700"
            role="alert"
          >
            {errors.email.message}
          </p>
        )}
      </label>

      <label
        className="flex flex-col gap-2 text-xs font-semibold text-[#26352a]"
        htmlFor="password"
      >
        Senha
        <span className="flex h-12 items-center gap-2.5 rounded-[10px] border border-[#e4eae2] bg-[#f8faf7] px-[14px] text-[#718077] transition focus-within:border-green-600 focus-within:ring-2 focus-within:ring-green-100">
          <svg
            className="size-[18px] shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
          </svg>
          <input
            id="password"
            type={isPasswordVisible ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Digite sua senha"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={passwordErrorId}
            className="min-w-0 flex-1 bg-transparent text-xs font-normal text-[#26352a] outline-none placeholder:text-[#77847a]"
            {...register("password", { onChange: clearServerFeedback })}
          />
          <button
            type="button"
            className="rounded p-1 text-[#718077] hover:text-green-700 focus-visible:outline-2 focus-visible:outline-green-600"
            aria-label={isPasswordVisible ? "Ocultar senha" : "Mostrar senha"}
            aria-pressed={isPasswordVisible}
            onClick={() => setIsPasswordVisible((visible) => !visible)}
          >
            <svg
              className="size-[18px]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
              <circle cx="12" cy="12" r="2.5" />
            </svg>
          </button>
        </span>
        {errors.password && (
          <p
            id="password-error"
            className="text-[11px] font-normal text-red-700"
            role="alert"
          >
            {errors.password.message}
          </p>
        )}
      </label>

      {!isRegistering && (
        <div className="flex min-h-[17px] items-center justify-end text-xs">
          <button
            type="button"
            className="font-semibold text-[#15803d] hover:text-green-800 hover:underline"
            onClick={handlePasswordReset}
          >
            Esqueci minha senha
          </button>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        className="flex h-12 w-full items-center justify-center gap-2.5 rounded-[10px] bg-[#16a34a] px-4 text-[13px] font-semibold text-white transition hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 active:scale-[0.99] disabled:cursor-wait disabled:opacity-70 cursor-pointer"
      >
        {isSubmitting ? (
          <>
            <span
              className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
              aria-hidden="true"
            />
            {isRegistering ? "Criando conta..." : "Entrando..."}
          </>
        ) : (
          <>
            {isRegistering ? "Criar conta" : "Entrar"}
            <svg
              className="size-[18px]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </>
        )}
      </button>

      {errors.root?.server && (
        <p className="text-center text-xs text-red-700" role="alert">
          {errors.root.server.message}
        </p>
      )}
      {feedback && (
        <p
          className={`text-center text-xs ${
            feedback.startsWith("Acesso") ? "text-green-700" : "text-[#66766b]"
          }`}
          role="status"
          aria-live="polite"
        >
          {feedback}
        </p>
      )}
      <p className="text-center text-xs text-[#66766b]">
        {isRegistering ? "Já tem uma conta?" : "Ainda não tem uma conta?"}{" "}
        <button
          type="button"
          className="font-semibold text-[#15803d] hover:text-green-800 hover:underline"
          onClick={toggleMode}
        >
          {isRegistering ? "Entrar" : "Cadastrar-se"}
        </button>
      </p>
    </form>
  );
}
