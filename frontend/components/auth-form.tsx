"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { PlaneTakeoff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { api } from "@/lib/api";
import { useSession } from "@/store/session";

const signInSchema = z.object({ email: z.string().email("Enter a valid email address."), password: z.string().min(1, "Enter your password.") });
const registerSchema = signInSchema.extend({
  firstName: z.string().trim().min(1, "Enter your first name.").max(80),
  lastName: z.string().trim().min(1, "Enter your last name.").max(80),
  password: z.string().min(12, "Use at least 12 characters.").max(128).regex(/[a-z]/, "Include a lowercase letter.").regex(/[A-Z]/, "Include an uppercase letter.").regex(/[0-9]/, "Include a number."),
});
const signInFormSchema = signInSchema.extend({ firstName: z.string().optional(), lastName: z.string().optional() });
type AuthValues = { email: string; password: string; firstName?: string; lastName?: string };
type AuthResponse = { user: { id: string; email: string; firstName: string; lastName: string; role: "CUSTOMER" | "ADMIN" | "SUPPORT" }; session: { accessToken: string } };

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const setSession = useSession((state) => state.setSession);
  const [serverError, setServerError] = useState("");
  const schema = mode === "login" ? signInFormSchema : registerSchema;
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AuthValues>({ resolver: zodResolver(schema) });
  const onSubmit = async (values: AuthValues) => {
    setServerError("");
    try {
      const { password, ...details } = values;
      const response = await api<AuthResponse>(`/auth/${mode === "login" ? "login" : "register"}`, {
        method: "POST",
        body: JSON.stringify(mode === "login"
          ? { email: details.email, password }
          : { email: details.email, firstName: details.firstName ?? "", lastName: details.lastName ?? "", password }),
      });
      setSession(response.session.accessToken, response.user);
      router.push("/trips");
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "We couldn’t complete that request.");
    }
  };
  const inputStyle = "mt-2 w-full rounded-xl border border-white/[.12] bg-[#080b16] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[#d4af37]/60";
  return <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#050816] px-5 py-12">
    <div className="pointer-events-none absolute -left-36 -top-32 size-[450px] rounded-full bg-[#1e3a8a]/20 blur-[120px]" />
    <div className="pointer-events-none absolute -bottom-48 -right-36 size-[450px] rounded-full bg-[#d4af37]/[.07] blur-[120px]" />
    <section className="glass relative w-full max-w-[470px] rounded-[26px] p-7 sm:p-9">
      <Link href="/" className="mb-9 inline-flex items-center gap-2 text-sm font-semibold tracking-[.2em]"><span className="grid size-9 place-items-center rounded-lg border border-[#d4af37]/35 bg-[#d4af37]/[.08] text-[#e7c660]"><PlaneTakeoff size={17} /></span> VIHAGA</Link>
      <p className="mb-2 text-[10px] uppercase tracking-[.24em] text-[#dfbf58]">{mode === "login" ? "Welcome back" : "A world is waiting"}</p>
      <h1 className="serif text-[34px]">{mode === "login" ? "Good to see you." : "Your next story starts here."}</h1>
      <p className="mt-2 text-sm text-[#9aa5bb]">{mode === "login" ? "Sign in to find your journeys, all in one place." : "Create your account and travel a little more personally."}</p>
      <form className="mt-7 grid gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        {mode === "register" && <div className="grid grid-cols-2 gap-3"><label className="text-xs text-white/65">First name<input {...register("firstName")} autoComplete="given-name" placeholder="First name" className={inputStyle} />{errors.firstName && <span className="mt-1 block text-[11px] text-[#ff8585]">{errors.firstName.message}</span>}</label><label className="text-xs text-white/65">Last name<input {...register("lastName")} autoComplete="family-name" placeholder="Last name" className={inputStyle} />{errors.lastName && <span className="mt-1 block text-[11px] text-[#ff8585]">{errors.lastName.message}</span>}</label></div>}
        <label className="text-xs text-white/65">Email address<input {...register("email")} autoComplete="email" placeholder="you@example.com" className={inputStyle} />{errors.email && <span className="mt-1 block text-[11px] text-[#ff8585]">{errors.email.message}</span>}</label>
        <label className="text-xs text-white/65">Password<input {...register("password")} autoComplete={mode === "login" ? "current-password" : "new-password"} type="password" placeholder={mode === "register" ? "At least 12 characters" : "Your password"} className={inputStyle} />{errors.password && <span className="mt-1 block text-[11px] text-[#ff8585]">{errors.password.message}</span>}</label>
        {serverError && <p role="alert" className="rounded-lg border border-[#ff5252]/20 bg-[#ff5252]/[.07] px-3 py-2.5 text-xs text-[#ffaaaa]">{serverError}</p>}
        <button disabled={isSubmitting} className="gold-button mt-1 rounded-xl px-5 py-3.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60">{isSubmitting ? "One moment…" : mode === "login" ? "Sign in" : "Create account"}</button>
      </form>
      <p className="mt-6 text-center text-xs text-white/45">{mode === "login" ? "New to VIHAGA?" : "Already have an account?"} <Link className="text-[#e7c660] hover:text-white" href={mode === "login" ? "/auth/register" : "/auth/login"}>{mode === "login" ? "Create an account" : "Sign in"}</Link></p>
      <p className="mt-5 text-center text-[10px] leading-5 text-white/30">By continuing, you agree to our Terms of Service and Privacy Policy.</p>
    </section>
  </main>;
}
