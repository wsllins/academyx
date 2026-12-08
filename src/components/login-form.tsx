"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { authenticate } from "../services/api-service.js";
import { setCurrentUser } from "../state/auth-state.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Informe seu e-mail.")
    .regex(emailPattern, "Informe um e-mail válido."),
  password: z
    .string()
    .min(1, "Informe sua senha.")
    .regex(
      passwordPattern,
      "A senha deve ter pelo menos 8 caracteres, incluindo letras e números.",
    ),
  remember: z.boolean(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginForm() {
  const router = useRouter();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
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
    defaultValues: { email: "", password: "", remember: false },
    mode: "onBlur",
  });

  useEffect(
    () => () => {
      if (redirectTimer !== null) window.clearTimeout(redirectTimer);
    },
    [redirectTimer],
  );

  const clearServerFeedback = () => {
    clearErrors("root.server");
    setFeedback("");
  };

  const onSubmit = async ({ email, password, remember }: LoginFormValues) => {
    setFeedback("Validando suas credenciais...");

    try {
      const user = await authenticate(email, password);
      setCurrentUser(user, remember);
      setFeedback("Acesso confirmado. Redirecionando...");
      const timer = window.setTimeout(() => {
        router.replace(
          user.role === "student"
            ? "/student/dashboard"
            : user.role === "teacher"
              ? "/teacher/dashboard"
              : "/admin/dashboard",
        );
      }, 500);
      setRedirectTimer(timer);
    } catch (error) {
      setFeedback("");
      setError("root.server", {
        type: "server",
        message:
          error instanceof Error
            ? error.message
            : "Não foi possível autenticar. Tente novamente.",
      });
    }
  };

  const emailErrorId = errors.email ? "email-error" : undefined;
  const passwordErrorId = errors.password ? "password-error" : undefined;

  return (
    <form
      className="flex flex-col gap-5 lg:gap-4"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
    >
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

      <div className="flex min-h-[17px] items-center justify-between gap-3 text-xs">
        <label
          htmlFor="remember"
          className="flex cursor-pointer items-center gap-2 text-[#354238]"
        >
          <input
            id="remember"
            type="checkbox"
            className="size-[15px] rounded border-[#dce5dc] accent-green-600 focus:ring-green-600"
            {...register("remember")}
          />
          Lembrar acesso
        </label>
        <a
          href="#recuperar-senha"
          className="font-semibold text-[#15803d] hover:text-green-800 hover:underline"
          onClick={(event) => {
            event.preventDefault();
            setFeedback("A recuperação de senha ainda não está disponível.");
            clearErrors("root.server");
          }}
        >
          Esqueci minha senha
        </a>
      </div>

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
            Entrando...
          </>
        ) : (
          <>
            Entrar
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
    </form>
  );
}
