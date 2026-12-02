"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { FiArrowLeft, FiMail, FiCheck } from "react-icons/fi";
import { toast } from "sonner";
import { useStaggerIn } from "@/lib/animations";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const formRef = useRef<HTMLDivElement>(null);
  useStaggerIn(formRef, "[data-animate]", { delay: 0.1, stagger: 0.08 });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email address");
      return;
    }
    setIsLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://api.komot.online";
      const response = await fetch(`${apiUrl}/api/auth/password-reset/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      // Always show success to avoid email enumeration
      setSubmitted(true);
    } catch (error) {
      // Still show success for security
      setSubmitted(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12" style={{ backgroundColor: "#F8FAFC" }}>
      <div className="w-full max-w-md" ref={formRef}>
        {/* Back link */}
        <div className="mb-8" data-animate>
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-2 text-sm font-medium transition-colors"
            style={{ color: "#64748B" }}
          >
            <FiArrowLeft className="w-4 h-4" />
            Back to sign in
          </Link>
        </div>

        {/* Logo */}
        <div className="flex items-center gap-3 mb-8" data-animate>
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: "#166534" }}
          >
            <span className="font-extrabold text-white" style={{ fontFamily: "var(--font-jakarta)" }}>M</span>
          </div>
          <span className="font-extrabold text-lg tracking-tight" style={{ color: "#166534", fontFamily: "var(--font-jakarta)" }}>
            myCUIB
          </span>
        </div>

        {!submitted ? (
          <>
            <div data-animate>
              <h1
                className="text-3xl font-extrabold tracking-tight mb-2"
                style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}
              >
                Forgot password?
              </h1>
              <p className="text-sm mb-8" style={{ color: "#64748B" }}>
                Enter your email and we'll send you a reset link.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div data-animate>
                <label htmlFor="email" className="block text-xs font-semibold mb-1.5" style={{ color: "#1E293B" }}>
                  Email Address
                </label>
                <div className="relative">
                  <FiMail
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4"
                    style={{ color: "#94A3B8" }}
                  />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm"
                    style={{
                      backgroundColor: "#F8FAFC",
                      border: "1px solid #E2E8F0",
                      color: "#1E293B",
                      outline: "none",
                    }}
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
              </div>

              <div data-animate>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed hover:brightness-110"
                  style={{
                    backgroundColor: "#166534",
                    color: "#FFFFFF",
                    boxShadow: "0 6px 20px rgba(22,101,52,0.28)",
                  }}
                >
                  {isLoading ? "Sending…" : "Send Reset Link"}
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="text-center" data-animate>
            <div
              className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ backgroundColor: "#DCFCE7" }}
            >
              <FiCheck className="w-10 h-10" style={{ color: "#166534" }} />
            </div>
            <h2
              className="text-2xl font-extrabold mb-3"
              style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}
            >
              Check your email
            </h2>
            <p className="text-sm mb-8 leading-relaxed" style={{ color: "#64748B" }}>
              If an account exists for <strong>{email}</strong>, we've sent a password reset link. Check your inbox and spam folder.
            </p>
            <Link
              href="/auth/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-all"
              style={{ backgroundColor: "#166534", color: "#FFFFFF" }}
            >
              <FiArrowLeft className="w-4 h-4" />
              Back to sign in
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
