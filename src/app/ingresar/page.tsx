import type { Metadata } from "next";
import { Logo } from "../../components/app/Logo";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Ingresar | RETORNIX", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-[#0B1B33] p-5">
      <div className="w-full max-w-sm rounded-lg bg-white p-6 text-slate-900">
        <div className="inline-block rounded-md bg-[#0B1B33] p-3">
          <Logo />
        </div>
        <h1 className="mt-5 text-xl font-bold">Ingresar a tu cuenta</h1>
        <LoginForm />
      </div>
    </div>
  );
}
