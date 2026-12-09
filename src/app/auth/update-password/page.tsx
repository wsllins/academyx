import UpdatePasswordForm from "./update-password-form";
import { BrandLogo } from "../../../components/brand-logo";

export default function UpdatePasswordPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f8faf7] px-5 font-[Inter,ui-sans-serif,system-ui] text-[#17251b]">
      <section className="w-full max-w-md rounded-2xl border border-[#e1e9e0] bg-white p-8">
        <BrandLogo alt="AcademyX" className="mb-8 h-10 w-[196px]" />
        <h1 className="mb-2 text-2xl font-semibold">Redefinir senha</h1>
        <p className="mb-6 text-sm text-[#69776d]">Escolha uma nova senha para sua conta.</p>
        <UpdatePasswordForm />
      </section>
    </main>
  );
}
