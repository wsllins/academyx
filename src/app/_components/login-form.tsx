"use client";

import {
  useEffect,
  useState,
  type ReactNode,
  type SubmitEvent,
} from "react";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "../../components/header";
import { authenticate } from "../../services/api-service.js";
import { getCurrentUser, setCurrentUser } from "../../state/auth-state.js";

type LoginField = "email" | "password";
type LoginErrors = Partial<Record<LoginField, string>>;
type IconName = "book" | "chat" | "trophy" | "mail" | "lock" | "eye" | "shield" | "arrow";

const icons: Record<IconName, ReactNode> = {
  book: <path d="M12 7v14m0-14C10.5 5.5 8.5 5 3 5v14c5.5 0 7.5.5 9 2m0-14c1.5-1.5 3.5-2 9-2v14c-5.5 0-7.5.5-9 2" />,
  chat: <path d="M21 11.5a7.5 7.5 0 0 1-8 7.5 8.5 8.5 0 0 1-4-.9L3 20l1.8-4.2A7 7 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s9 2.9 9 7Z" />,
  trophy: <path d="M8 21h8m-4-4v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 7H4v2a4 4 0 0 0 4 4m9-6h3v2a4 4 0 0 1-4 4" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" /></>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" /><circle cx="12" cy="12" r="2.5" /></>,
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
};

function Icon({
  name,
  className = "size-5",
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

function homePathFor(role: unknown) {
  if (role === "student") return "/student/dashboard";
  if (role === "teacher") return "/teacher/dashboard";
  if (role === "admin") return "/admin/dashboard";
  return null;
}

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [feedback, setFeedback] = useState("");
  const [feedbackKind, setFeedbackKind] = useState<"info" | "error" | "success">("info");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const homePath = homePathFor(getCurrentUser()?.role);
    if (homePath) router.replace(homePath);
  }, [router]);

  const updateField = (field: LoginField, value: string) => {
    if (field === "email") setEmail(value);
    else setPassword(value);
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFeedback("");
  };

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors: LoginErrors = {};
    if (!email.trim()) nextErrors.email = "Informe seu e-mail.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Informe um e-mail válido.";
    }
    if (!password) nextErrors.password = "Informe sua senha.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    setFeedbackKind("info");
    setFeedback("Validando suas credenciais...");

    try {
      const user = await authenticate(email, password);
      setCurrentUser(user, remember);
      setFeedbackKind("success");
      setFeedback("Acesso confirmado. Redirecionando...");
      window.setTimeout(() => router.replace(homePathFor(user.role) ?? "/login"), 500);
    } catch (error) {
      setFeedbackKind("error");
      setFeedback(
        error instanceof Error
          ? error.message
          : "Não foi possível autenticar. Tente novamente.",
      );
      setIsSubmitting(false);
    }
  };

  const fieldErrorClass = "text-[11px] font-normal text-red-700";

  return (
    <main className="grid min-h-screen w-full min-w-0 overflow-x-clip bg-[#f8faf7] font-[Inter,ui-sans-serif,system-ui] text-[#17251b] lg:h-screen lg:min-h-0 lg:grid-rows-[minmax(0,1fr)] lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1fr)] min-[1280px]:grid-cols-[650px_minmax(0,790px)] min-[1280px]:justify-center">
      <aside className="flex min-w-0 min-h-[760px] flex-col justify-between bg-[#dcfce7] px-6 py-8 sm:px-10 lg:min-h-0 lg:px-12 lg:py-6 min-[1280px]:px-16">
        <a href="/academyx/" aria-label="AcademyX, página inicial">
          <img
            src="/academyx/logo.svg"
            alt="AcademyX — Aprender é avançar"
            className="h-10 w-[196px] object-contain object-left"
          />
        </a>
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
          <section
            className="min-h-[298px] w-full min-w-0 rounded-2xl border border-[#d8e8dc] bg-white p-7"
            aria-label="Como a AcademyX ajuda você"
          >
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-[#dcfce7] text-green-600">
                <Icon name="book" className="size-6" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[#17251b]">Cada passo conta.</h2>
                <p className="mt-0.5 text-xs text-[#748078]">
                  Uma jornada de aprendizado contínuo
                </p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {(["book", "chat", "trophy"] as const).map((name, index) => (
                <div
                  className={`flex h-[82px] flex-col items-center justify-center gap-2 rounded-xl bg-[#f7faf7] ${
                    index === 2 ? "text-amber-500" : "text-green-600"
                  }`}
                  key={name}
                >
                  <Icon name={name} className="size-6" />
                  <span className="text-[11px] font-semibold text-[#26352a]">
                    {["Estude", "Pergunte", "Evolua"][index]}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex w-full min-w-0 flex-col items-start gap-2 border-t border-[#e4eae2] pt-4 sm:flex-row sm:items-center sm:gap-3">
              <svg className="h-9 w-[100px] shrink-0 text-green-600 sm:w-[132px]" viewBox="0 0 132 38" fill="none" aria-hidden="true">
                <path d="m2 33 27-9 25 4 26-20 25 6L130 2" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#26352a]">Pequenos passos. Impacto real.</p>
                <p className="mt-0.5 text-[10px] text-[#748078]">
                  Seu conhecimento cresce a cada encontro.
                </p>
              </div>
            </div>
          </section>
        </div>
        <p className="text-[10px] text-[#718077]">AcademyX © 2026 · Feito para evoluir</p>
      </aside>

      <section
        className="flex min-w-0 min-h-[680px] flex-col items-center justify-center gap-8 bg-[#f8faf7] px-5 py-12 sm:px-8 lg:min-h-0 lg:gap-4 lg:py-6"
        aria-label="Acesso à AcademyX"
      >
        <div className="w-full max-w-[452px] rounded-2xl border border-[#e1e9e0] bg-white p-6 shadow-[0_8px_30px_rgba(23,37,27,0.025)] sm:p-8 lg:p-6">
          <div className="mb-6 flex flex-col gap-2">
            <h2 className="text-[28px] font-semibold leading-tight tracking-[-0.035em]">
              Bom ter você de volta.
            </h2>
            <p className="text-[13px] leading-[1.45] text-[#69776d]">
              Entre na AcademyX com o seu e-mail.
            </p>
          </div>
          <form className="flex flex-col gap-5 lg:gap-4" noValidate onSubmit={submit}>
            <label className="flex flex-col gap-2 text-xs font-semibold text-[#26352a]" htmlFor="email">
              E-mail
              <span className="flex h-12 items-center gap-2.5 rounded-[10px] border border-[#e4eae2] bg-[#f8faf7] px-[14px] text-[#718077] transition focus-within:border-green-600 focus-within:ring-2 focus-within:ring-green-100">
                <Icon name="mail" className="size-[18px] shrink-0" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  placeholder="seu.email@email.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  required
                  className="min-w-0 flex-1 bg-transparent text-xs font-normal text-[#26352a] outline-none placeholder:text-[#77847a]"
                  value={email}
                  onChange={(event) => updateField("email", event.target.value)}
                />
              </span>
              {errors.email && <p id="email-error" className={fieldErrorClass} role="alert">{errors.email}</p>}
            </label>
            <label className="flex flex-col gap-2 text-xs font-semibold text-[#26352a]" htmlFor="password">
              Senha
              <span className="flex h-12 items-center gap-2.5 rounded-[10px] border border-[#e4eae2] bg-[#f8faf7] px-[14px] text-[#718077] transition focus-within:border-green-600 focus-within:ring-2 focus-within:ring-green-100">
                <Icon name="lock" className="size-[18px] shrink-0" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Digite sua senha"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  required
                  className="min-w-0 flex-1 bg-transparent text-xs font-normal text-[#26352a] outline-none placeholder:text-[#77847a]"
                  value={password}
                  onChange={(event) => updateField("password", event.target.value)}
                />
                <button
                  className="rounded p-1 text-[#718077] hover:text-green-700 focus-visible:outline-2 focus-visible:outline-green-600"
                  type="button"
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  <Icon name="eye" className="size-[18px]" />
                </button>
              </span>
              {errors.password && <p id="password-error" className={fieldErrorClass} role="alert">{errors.password}</p>}
            </label>
            <div className="flex min-h-[17px] items-center justify-between gap-3 text-xs">
              <label className="flex cursor-pointer items-center gap-2 text-[#354238]" htmlFor="remember">
                <input
                  id="remember"
                  name="remember"
                  type="checkbox"
                  className="size-[15px] rounded border-[#dce5dc] accent-green-600 focus:ring-green-600"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                />
                Lembrar acesso
              </label>
              <a href="#recuperar-senha" className="font-semibold text-[#15803d] hover:text-green-800 hover:underline">
                Esqueci minha senha
              </a>
            </div>
            <button
              className="flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-[10px] bg-[#16a34a] px-4 text-[13px] font-semibold text-white transition hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? "Entrando..." : "Entrar"}
              {!isSubmitting && <Icon name="arrow" className="size-[18px]" />}
            </button>
            {feedback && (
              <p
                className={`text-center text-xs ${
                  feedbackKind === "error"
                    ? "text-red-700"
                    : feedbackKind === "success"
                      ? "text-green-700"
                      : "text-[#66766b]"
                }`}
                role={feedbackKind === "error" ? "alert" : "status"}
                aria-live="polite"
              >
                {feedback}
              </p>
            )}
          </form>
          <div className="mt-5 flex min-h-[17px] items-center justify-center gap-3 text-xs">
            <a href="#cadastrar" className="font-semibold text-[#15803d] hover:text-green-800 hover:underline">
              Cadastrar-se
            </a>
          </div>
          <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#f7faf7] px-3 py-3 text-[#15803d]">
            <span className="mt-0.5 shrink-0"><Icon name="shield" className="size-[17px]" /></span>
            <p className="text-[10px] leading-[1.5] text-[#68766c]">
              Você é livre para escolher suas disciplinas e organizar seu tempo da maneira que preferir. Não é necessário limitar seu número de matérias.
            </p>
          </div>
        </div>
        <div className="flex w-full max-w-[452px] flex-col items-center gap-3">
          <p className="cursor-pointer text-center text-[11px] text-[#718077] hover:text-green-800 hover:underline">
            Precisa de ajuda?
          </p>
          <ThemeToggle />
        </div>
      </section>
    </main>
  );
}
