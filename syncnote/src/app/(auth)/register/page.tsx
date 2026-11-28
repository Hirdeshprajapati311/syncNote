"use client";
import { useRegister } from "@/hooks/useAuth";
import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { RegisterAccountData, registerSchema } from "../../../../validators/auth.validator";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";

export default function RegisterPage() {


  const [showPassword, setShowPassword] = useState(false);
  const { mutate: register, isPending } = useRegister();

  const { register: reg, handleSubmit, formState: { errors } } = useForm<RegisterAccountData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: ""
    },
    mode: "onChange"
  })

  const onSubmit = (data: RegisterAccountData) => {
    register(data)
  }


  return (
    <main className="min-h-screen bg-[#f7f6fc] p-1.5">
      <div className="grid min-h-[calc(100vh-12px)] overflow-hidden rounded-lg lg:grid-cols-[3fr_2fr]">

        {/* Left branding section */}
        <section className="relative flex flex-col justify-center overflow-hidden bg-[radial-gradient(ellipse_at_55%_35%,#dce1ff_0%,#e9ebff_55%,#f0f2ff_100%)] px-8 py-12 sm:px-12 lg:px-[8%]">

          {/* Logo */}
          <Link href="/" className="mb-10 inline-flex w-fit">
            <Image
              src="/favicon.png"
              alt="SyncNote"
              width={150}
              height={45}
              priority
              className="h-auto w-[40px] object-contain rounded-lg"
            />
          </Link>

          {/* Hero content */}
          <div className="max-w-lg">
            <h1 className="text-3xl font-bold leading-[1.15] tracking-tight text-[#101d36] sm:text-4xl">
              Local-first speed
              <br />
              meets global
              <br />
              collaboration.
            </h1>

            <p className="mt-4 max-w-md text-sm leading-6 text-[#52617e]">
              The uncompromising workspace for teams that demand
              absolute performance and complete data ownership.
            </p>
          </div>

          {/* Dashboard preview */}
          <div className="relative mt-8 w-full max-w-[520px] overflow-hidden rounded-lg border border-[#d5d9eb] bg-white shadow-[0_15px_35px_rgba(53,65,120,0.14)]">
            <div className="flex h-7 items-center justify-between border-b border-gray-200 bg-[#f7f8fc] px-4">
              <div className="flex gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#e5e7eb]" />
                <span className="h-2 w-2 rounded-full bg-[#e5e7eb]" />
                <span className="h-2 w-2 rounded-full bg-[#e5e7eb]" />
              </div>
              <span className="text-[10px] text-gray-400">
                SyncNote Workspace
              </span>
              <div className="w-8" />
            </div>

            <Image
              src="/leftdashboard.png"
              alt="SyncNote dashboard preview"
              width={1200}
              height={800}
              priority
              className="h-auto w-full object-cover"
            />
          </div>
        </section>

        {/* Right registration section */}
        <section className="flex items-center justify-center bg-[#fcfbff] px-6 py-12 sm:px-12">
          <div className="w-full max-w-[360px]">

            {/* Heading */}
            <div className="mb-6">
              <h2 className="text-xl font-semibold tracking-tight text-[#111827]">
                Create your account
              </h2>
              <p className="mt-1 text-xs text-[#64748b]">
                Start your fast, secure workspace today.
              </p>
            </div>

            {/* Social login */}
            <div className="space-y-2">
              <button
                type="button"
                className="flex h-[34px] w-full items-center justify-center gap-2 rounded-md border border-[#dedbea] bg-transparent text-xs font-medium text-[#273044] transition hover:bg-[#f1effb]"
              >
                <svg viewBox="0 0 48 48" className="h-3.5 w-3.5">
                  <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.3 0 24 0 14.6 0 6.4 5.4 2.4 13.3l7.8 6.1C12.1 13.8 17.6 9.5 24 9.5Z" />
                  <path fill="#4285F4" d="M46.1 24.5c0-1.6-.2-3.2-.5-4.7H24v9h12.4c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7-10.1 7-17.3Z" />
                  <path fill="#FBBC05" d="M10.2 28.6c-.6-1.5-.9-3-.9-4.6s.3-3.2.9-4.6l-7.8-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.4 10.7l7.8-6.1Z" />
                  <path fill="#34A853" d="M24 48c6.3 0 11.6-2.1 15.4-6.2l-7.5-5.8c-2.1 1.4-4.7 2.2-7.9 2.2-6.4 0-11.9-4.3-13.8-10l-7.8 6.1C6.4 42.6 14.6 48 24 48Z" />
                </svg>
                Continue with Google
              </button>

              <button
                type="button"
                className="flex h-[34px] w-full items-center justify-center gap-2 rounded-md border border-[#dedbea] bg-transparent text-xs font-medium text-[#273044] transition hover:bg-[#f1effb]"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
                  <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.5-1.28-1.24-1.62-1.24-1.62-1.01-.7.08-.69.08-.69 1.12.08 1.71 1.15 1.71 1.15.99 1.7 2.59 1.21 3.22.93.1-.72.39-1.21.7-1.49-2.47-.28-5.07-1.24-5.07-5.5 0-1.22.43-2.22 1.15-3-.12-.28-.5-1.42.11-2.95 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.56 0c2.11-1.44 3.05-1.14 3.05-1.14.61 1.53.23 2.67.11 2.95.72.78 1.15 1.78 1.15 3 0 4.27-2.6 5.21-5.08 5.49.4.35.76 1.02.76 2.06v3.06c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
                </svg>
                Continue with GitHub
              </button>
            </div>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#e5e1ee]" />
              <span className="text-[11px] text-[#8b8798]">
                Or continue with email
              </span>
              <div className="h-px flex-1 bg-[#e5e1ee]" />
            </div>

            {/* Registration form */}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <div>
                <label htmlFor="name" className="mb-1 block text-[11px] font-medium text-[#334155]">
                  Full Name
                </label>

                <input
                  id="name"
                  type="text"
                  placeholder="Jane Doe"
                  {...reg("fullName")}
                  className="h-[37px] w-full rounded-md border border-[#dedbea] bg-white px-3 text-xs outline-none focus:border-[#6254e8] focus:ring-2 focus:ring-[#6254e8]/10"
                />

                {errors.fullName && (
                  <p className="mt-1 text-[10px] text-red-500">
                    {errors.fullName.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="email" className="mb-1 block text-[11px] font-medium text-[#334155]">
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="jane@example.com"
                  {...reg("email")}
                  className="h-[37px] w-full rounded-md border border-[#dedbea] bg-white px-3 text-xs outline-none focus:border-[#6254e8] focus:ring-2 focus:ring-[#6254e8]/10"
                />

                {errors.email && (
                  <p className="mt-1 text-[10px] text-red-500">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1 block text-[11px] font-medium text-[#334155]"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    {...reg("password")}
                    className="h-[37px] w-full rounded-md border border-[#dedbea] bg-white px-3 pr-10 text-xs outline-none focus:border-[#6254e8] focus:ring-2 focus:ring-[#6254e8]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff size={15} />
                    ) : (
                      <Eye size={15} />
                    )}
                  </button>
                </div>

                {errors.password && (
                  <p className="mt-1 text-[10px] text-red-500">
                    {errors.password.message}
                  </p>
                )}
              </div>
              <button
                type="submit"
                disabled={isPending}
                className="h-[38px] w-full rounded-md bg-gradient-to-r from-[#6255ee] to-[#5044e9] text-xs font-semibold text-white shadow-[0_4px_10px_rgba(91,76,235,0.2)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending ? "Creating account..." : "Sign Up"}
              </button>
            </form>


            {/* Sign in */}
            <p className="mt-5 text-center text-[11px] text-[#64748b]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-[#5145d9] hover:underline"
              >
                Sign In
              </Link>
            </p>

            {/* Legal */}
            <p className="mx-auto mt-7 max-w-[280px] text-center text-[10px] leading-[1.6] text-[#9994a7]">
              By clicking "Sign Up", you agree to our{" "}
              <Link href="/terms" className="underline hover:text-[#5145d9]">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline hover:text-[#5145d9]">
                Privacy Policy
              </Link>.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

