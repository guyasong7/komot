"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FiArrowRight, FiBookOpen, FiFileText, FiCalendar, FiEye, FiEyeOff } from "react-icons/fi";
import { authApi } from "@/lib/api/endpoints";
import { apiClient, getErrorMessage } from "@/lib/api/client";
import { toast } from "sonner";
import { useStaggerIn, heroBackgroundPatterns } from "@/lib/animations";

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ matricule: "", password: "" });

  const formRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useStaggerIn(formRef, "[data-animate]", { delay: 0.15, stagger: 0.08 });
  useStaggerIn(panelRef, "[data-animate]", { delay: 0.3, stagger: 0.1 });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await authApi.login(formData.matricule, formData.password);
      apiClient.setTokens(response.access, response.refresh);
      toast.success(`Welcome back, ${response.user.first_name || response.user.matricule}!`);
      router.push("/dashboard");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle = {
    backgroundColor: "#F8FAFC",
    border: "1px solid #E2E8F0",
    color: "#1E293B",
    borderRadius: "12px",
    padding: "14px 18px",
    width: "100%",
    fontSize: "15px",
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
  } as React.CSSProperties;

  const featureItems = [
    { icon: FiFileText, text: "10,000+ past exam papers" },
    { icon: FiBookOpen, text: "Step-by-step student guides" },
    { icon: FiCalendar, text: "Live academic timetables" },
  ];

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: "#F8FAFC" }}>
      {/* ── Left brand panel ── */}
      <div
        className="hidden lg:flex flex-col justify-between w-[46%] min-h-screen p-12 relative overflow-hidden"
        style={{ background: "linear-gradient(155deg, #14532D 0%, #166534 55%, #15803D 100%)" }}
        ref={panelRef}
      >
        {/* Background pattern */}
        <div
          className="absolute inset-0 opacity-25"
          style={{ backgroundImage: heroBackgroundPatterns.dots, backgroundSize: "28px 28px" }}
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(22,163,74,0.2), transparent 65%)" }}
          aria-hidden="true"
        />

        {/* Logo */}
        <div className="relative z-10" data-animate>
          <Link href="/" className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.2)" }}
            >
              <span
                className="font-extrabold text-xl text-white"
                style={{ fontFamily: "var(--font-jakarta)" }}
              >
                K
              </span>
            </div>
            <span
              className="font-extrabold text-xl text-white tracking-tight"
              style={{ fontFamily: "var(--font-jakarta)" }}
            >
              myCUIB
            </span>
          </Link>
        </div>

        {/* Centre copy */}
        <div className="relative z-10 space-y-8">
          <div data-animate>
            <h2
              className="text-4xl font-extrabold text-white leading-tight tracking-tight mb-4"
              style={{ fontFamily: "var(--font-jakarta)" }}
            >
              Make university life{" "}
              <span
                className="px-3 py-1 rounded-xl"
                style={{ backgroundColor: "rgba(255,255,255,0.14)" }}
              >
                easier.
              </span>
            </h2>
            <p className="text-white/80 text-base leading-relaxed">
              Everything you need to stay ahead at CUIB — past questions, guides, and updates,
              all in one place.
            </p>
          </div>

          <div className="space-y-4">
            {featureItems.map((f) => (
              <div key={f.text} className="flex items-center gap-3" data-animate>
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: "rgba(255,255,255,0.12)" }}
                >
                  <f.icon className="w-4 h-4 text-white" />
                </div>
                <span className="text-white/90 text-sm font-medium">{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer badge */}
        <div className="relative z-10" data-animate>
          <span
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold tracking-widest uppercase"
            style={{ backgroundColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.75)" }}
          >
            Powered by CUIB IT Club
          </span>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 lg:py-0">
        <div className="w-full max-w-md" ref={formRef}>

          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden" data-animate>
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "#166534" }}
            >
              <span className="font-extrabold text-white" style={{ fontFamily: "var(--font-jakarta)" }}>M</span>
            </div>
            <span className="font-extrabold text-lg tracking-tight" style={{ color: "#166534", fontFamily: "var(--font-jakarta)" }}>myCUIB</span>
          </div>

          <div data-animate>
            <h1
              className="text-3xl font-extrabold tracking-tight mb-1"
              style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}
            >
              Welcome back
            </h1>
            <p className="text-sm mb-8" style={{ color: "#64748B" }}>
              Sign in with your CUIB matricule number
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            {/* Matricule */}
            <div data-animate>
              <label
                htmlFor="matricule"
                className="block text-sm font-semibold mb-1.5"
                style={{ color: "#1E293B" }}
              >
                Matricule Number
              </label>
              <input
                id="matricule"
                name="matricule"
                type="text"
                autoComplete="username"
                required
                value={formData.matricule}
                onChange={(e) =>
                  setFormData({ ...formData, matricule: e.target.value.toUpperCase() })
                }
                placeholder="e.g. 24SI-001010"
                style={inputStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "#166534";
                  e.currentTarget.style.boxShadow = "0 0 0 3px rgba(22,101,52,0.08)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "#E2E8F0";
                  e.currentTarget.style.boxShadow = "none";
                }}
              />
            </div>

            {/* Password */}
            <div data-animate>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold"
                  style={{ color: "#1E293B" }}
                >
                  Password
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="text-xs font-medium transition-colors duration-200"
                  style={{ color: "#16A34A" }}
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  style={{ ...inputStyle, paddingRight: "48px" }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = "#166534";
                    e.currentTarget.style.boxShadow = "0 0 0 3px rgba(22,101,52,0.08)";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = "#E2E8F0";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer"
                  style={{ color: "#94A3B8" }}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Remember me */}
            <div data-animate className="flex items-center gap-2">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="w-4 h-4 rounded cursor-pointer"
                style={{ accentColor: "#166534" }}
              />
              <label
                htmlFor="remember-me"
                className="text-sm cursor-pointer"
                style={{ color: "#475569" }}
              >
                Remember me
              </label>
            </div>

            {/* Submit */}
            <div data-animate>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-base transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed hover:brightness-110"
                style={{
                  backgroundColor: "#166534",
                  color: "#FFFFFF",
                  boxShadow: "0 6px 20px rgba(22,101,52,0.28)",
                }}
              >
                {isLoading ? "Signing in…" : (
                  <>Sign in <FiArrowRight className="w-4 h-4" /></>
                )}
              </button>
            </div>
          </form>

          {/* Divider */}
          <div data-animate className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px" style={{ backgroundColor: "#E2E8F0" }} />
            <span className="text-xs" style={{ color: "#94A3B8" }}>New to myCUIB?</span>
            <div className="flex-1 h-px" style={{ backgroundColor: "#E2E8F0" }} />
          </div>

          <div data-animate>
            <Link
              href="/auth/register"
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 cursor-pointer"
              style={{
                border: "1.5px solid #166534",
                color: "#166534",
                backgroundColor: "transparent",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = "#F0FDF4";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
              }}
            >
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
