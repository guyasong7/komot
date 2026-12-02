"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FiArrowRight, FiEye, FiEyeOff, FiCheck } from "react-icons/fi";
import { authApi, schoolsApi } from "@/lib/api/endpoints";
import { apiClient, getErrorMessage } from "@/lib/api/client";
import { toast } from "sonner";
import type { School, Department, Programme, Qualification, AcademicLevel } from "@/types/api";
import { useStaggerIn, heroBackgroundPatterns } from "@/lib/animations";

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [schools, setSchools] = useState<School[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [qualifications, setQualifications] = useState<Qualification[]>([]);
  const [levels, setLevels] = useState<AcademicLevel[]>([]);

  const [formData, setFormData] = useState({
    matricule: "",
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    confirm_password: "",
    school_id: "",
    department_id: "",
    programme_id: "",
    qualification_id: "",
    academic_level_id: "",
  });

  const formRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useStaggerIn(formRef, "[data-animate]", { delay: 0.1, stagger: 0.07 });
  useStaggerIn(panelRef, "[data-animate]", { delay: 0.3, stagger: 0.1 });

  useEffect(() => {
    schoolsApi.listSchools().then((r) => setSchools(r.results)).catch(() => toast.error("Failed to load schools"));
  }, []);

  useEffect(() => {
    if (!formData.school_id) { setDepartments([]); return; }
    schoolsApi.getDepartmentsBySchool(formData.school_id).then((r) => setDepartments(r.results)).catch(console.error);
  }, [formData.school_id]);

  useEffect(() => {
    if (!formData.department_id) { setProgrammes([]); return; }
    schoolsApi.getProgrammesByDepartment(formData.department_id).then((r) => setProgrammes(r.results)).catch(console.error);
  }, [formData.department_id]);

  useEffect(() => {
    if (!formData.programme_id) { setQualifications([]); return; }
    schoolsApi.getQualificationsByProgramme(formData.programme_id).then((r) => setQualifications(r.results)).catch(console.error);
  }, [formData.programme_id]);

  useEffect(() => {
    if (!formData.qualification_id) { setLevels([]); return; }
    schoolsApi.getLevelsByQualification(formData.qualification_id).then((r) => setLevels(r.results)).catch(console.error);
  }, [formData.qualification_id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirm_password) {
      toast.error("Passwords do not match");
      return;
    }
    setIsLoading(true);
    try {
      const response = await authApi.register(formData);
      apiClient.setTokens(response.access, response.refresh);
      toast.success("Account created successfully!");
      router.push("/dashboard");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const inputCls: React.CSSProperties = {
    backgroundColor: "#F8FAFC",
    border: "1px solid #E2E8F0",
    color: "#1E293B",
    borderRadius: "10px",
    padding: "12px 16px",
    width: "100%",
    fontSize: "14px",
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
  };

  const focusIn = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    e.currentTarget.style.borderColor = "#166534";
    e.currentTarget.style.boxShadow = "0 0 0 3px rgba(22,101,52,0.08)";
  };
  const focusOut = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    e.currentTarget.style.borderColor = "#E2E8F0";
    e.currentTarget.style.boxShadow = "none";
  };

  const selectCls: React.CSSProperties = {
    ...inputCls,
    cursor: "pointer",
  };

  const steps = ["Account", "Academic", "Password"];

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: "#F8FAFC" }}>
      {/* ── Left brand panel ── */}
      <div
        className="hidden lg:flex flex-col justify-between w-[42%] min-h-screen p-12 relative overflow-hidden"
        style={{ background: "linear-gradient(155deg, #14532D 0%, #166534 55%, #15803D 100%)" }}
        ref={panelRef}
      >
        <div
          className="absolute inset-0 opacity-25"
          style={{ backgroundImage: heroBackgroundPatterns.dots, backgroundSize: "28px 28px" }}
          aria-hidden="true"
        />
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(22,163,74,0.18), transparent 65%)" }}
          aria-hidden="true"
        />

        {/* Logo */}
        <div className="relative z-10" data-animate>
          <Link href="/" className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.2)" }}
            >
              <span className="font-extrabold text-xl text-white" style={{ fontFamily: "var(--font-jakarta)" }}>M</span>
            </div>
            <span className="font-extrabold text-xl text-white tracking-tight" style={{ fontFamily: "var(--font-jakarta)" }}>myCUIB</span>
          </Link>
        </div>

        {/* Centre copy */}
        <div className="relative z-10 space-y-6">
          <div data-animate>
            <h2
              className="text-4xl font-extrabold text-white leading-tight tracking-tight mb-3"
              style={{ fontFamily: "var(--font-jakarta)" }}
            >
              Your CUIB journey starts here.
            </h2>
            <p className="text-white/80 text-base leading-relaxed">
              Create your free account and unlock every resource the platform has to offer.
            </p>
          </div>

          <ul className="space-y-3">
            {[
              "Free forever — no credit card",
              "Instant access after sign-up",
              "Resources tailored to your programme",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3" data-animate>
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
                >
                  <FiCheck className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-white/85 text-sm">{item}</span>
              </li>
            ))}
          </ul>
        </div>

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
      <div className="flex-1 flex items-start justify-center px-6 py-10 lg:py-12 overflow-y-auto">
        <div className="w-full max-w-xl" ref={formRef}>
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden" data-animate>
            <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: "#166534" }}>
              <span className="font-extrabold text-white" style={{ fontFamily: "var(--font-jakarta)" }}>M</span>
            </div>
            <span className="font-extrabold text-lg tracking-tight" style={{ color: "#166534", fontFamily: "var(--font-jakarta)" }}>myCUIB</span>
          </div>

          <div data-animate>
            <h1
              className="text-3xl font-extrabold tracking-tight mb-1"
              style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}
            >
              Create your account
            </h1>
            <p className="text-sm mb-8" style={{ color: "#64748B" }}>
              Register with your CUIB matricule number
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit} noValidate>
            {/* ─── Personal ─── */}
            <div data-animate>
              <p className="text-xs font-bold tracking-widest uppercase mb-4" style={{ color: "#16A34A" }}>
                Personal Information
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="matricule" className="block text-xs font-semibold mb-1.5" style={{ color: "#1E293B" }}>
                      Matricule Number *
                    </label>
                    <input
                      id="matricule" name="matricule" type="text" required
                      value={formData.matricule}
                      onChange={(e) => setFormData({ ...formData, matricule: e.target.value.toUpperCase() })}
                      placeholder="e.g. 24SI-001010"
                      style={inputCls} onFocus={focusIn} onBlur={focusOut}
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-xs font-semibold mb-1.5" style={{ color: "#1E293B" }}>
                      Email (Optional)
                    </label>
                    <input
                      id="email" name="email" type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      style={inputCls} onFocus={focusIn} onBlur={focusOut}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="first_name" className="block text-xs font-semibold mb-1.5" style={{ color: "#1E293B" }}>
                    First Name *
                  </label>
                  <input
                    id="first_name" name="first_name" type="text" required
                    value={formData.first_name}
                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                    style={inputCls} onFocus={focusIn} onBlur={focusOut}
                  />
                </div>
                <div>
                  <label htmlFor="last_name" className="block text-xs font-semibold mb-1.5" style={{ color: "#1E293B" }}>
                    Last Name *
                  </label>
                  <input
                    id="last_name" name="last_name" type="text" required
                    value={formData.last_name}
                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                    style={inputCls} onFocus={focusIn} onBlur={focusOut}
                  />
                </div>
              </div>
            </div>

            {/* ─── Academic ─── */}
            <div data-animate>
              <div className="h-px mb-6" style={{ backgroundColor: "#E2E8F0" }} />
              <p className="text-xs font-bold tracking-widest uppercase mb-4" style={{ color: "#16A34A" }}>
                Academic Information
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="school_id" className="block text-xs font-semibold mb-1.5" style={{ color: "#1E293B" }}>School</label>
                  <select
                    id="school_id" name="school_id"
                    value={formData.school_id}
                    onChange={(e) => setFormData({ ...formData, school_id: e.target.value, department_id: "", programme_id: "", qualification_id: "", academic_level_id: "" })}
                    style={selectCls} onFocus={focusIn} onBlur={focusOut}
                  >
                    <option value="">Select a school</option>
                    {schools.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="department_id" className="block text-xs font-semibold mb-1.5" style={{ color: "#1E293B" }}>Department</label>
                  <select
                    id="department_id" name="department_id"
                    value={formData.department_id}
                    onChange={(e) => setFormData({ ...formData, department_id: e.target.value, programme_id: "", qualification_id: "", academic_level_id: "" })}
                    disabled={!formData.school_id || departments.length === 0}
                    style={{ ...selectCls, opacity: !formData.school_id ? 0.5 : 1 }}
                    onFocus={focusIn} onBlur={focusOut}
                  >
                    <option value="">Select a department</option>
                    {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="programme_id" className="block text-xs font-semibold mb-1.5" style={{ color: "#1E293B" }}>Programme</label>
                  <select
                    id="programme_id" name="programme_id"
                    value={formData.programme_id}
                    onChange={(e) => setFormData({ ...formData, programme_id: e.target.value, qualification_id: "", academic_level_id: "" })}
                    disabled={!formData.department_id || programmes.length === 0}
                    style={{ ...selectCls, opacity: !formData.department_id ? 0.5 : 1 }}
                    onFocus={focusIn} onBlur={focusOut}
                  >
                    <option value="">Select a programme</option>
                    {programmes.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="qualification_id" className="block text-xs font-semibold mb-1.5" style={{ color: "#1E293B" }}>Qualification</label>
                  <select
                    id="qualification_id" name="qualification_id"
                    value={formData.qualification_id}
                    onChange={(e) => setFormData({ ...formData, qualification_id: e.target.value, academic_level_id: "" })}
                    disabled={!formData.programme_id || qualifications.length === 0}
                    style={{ ...selectCls, opacity: !formData.programme_id ? 0.5 : 1 }}
                    onFocus={focusIn} onBlur={focusOut}
                  >
                    <option value="">Select a qualification</option>
                    {qualifications.map((q) => <option key={q.id} value={q.id}>{q.name}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="academic_level_id" className="block text-xs font-semibold mb-1.5" style={{ color: "#1E293B" }}>Academic Level</label>
                  <select
                    id="academic_level_id" name="academic_level_id"
                    value={formData.academic_level_id}
                    onChange={(e) => setFormData({ ...formData, academic_level_id: e.target.value })}
                    disabled={!formData.qualification_id || levels.length === 0}
                    style={{ ...selectCls, opacity: !formData.qualification_id ? 0.5 : 1 }}
                    onFocus={focusIn} onBlur={focusOut}
                  >
                    <option value="">Select your level</option>
                    {levels.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* ─── Password ─── */}
            <div data-animate>
              <div className="h-px mb-6" style={{ backgroundColor: "#E2E8F0" }} />
              <p className="text-xs font-bold tracking-widest uppercase mb-4" style={{ color: "#16A34A" }}>
                Set Password
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="password" className="block text-xs font-semibold mb-1.5" style={{ color: "#1E293B" }}>Password *</label>
                  <div className="relative">
                    <input
                      id="password" name="password" type={showPassword ? "text" : "password"} required
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      style={{ ...inputCls, paddingRight: "44px" }}
                      onFocus={focusIn} onBlur={focusOut}
                    />
                    <button type="button" onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                      style={{ color: "#94A3B8" }} aria-label={showPassword ? "Hide password" : "Show password"}>
                      {showPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="confirm_password" className="block text-xs font-semibold mb-1.5" style={{ color: "#1E293B" }}>Confirm Password *</label>
                  <div className="relative">
                    <input
                      id="confirm_password" name="confirm_password" type={showConfirm ? "text" : "password"} required
                      value={formData.confirm_password}
                      onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
                      style={{ ...inputCls, paddingRight: "44px" }}
                      onFocus={focusIn} onBlur={focusOut}
                    />
                    <button type="button" onClick={() => setShowConfirm((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                      style={{ color: "#94A3B8" }} aria-label={showConfirm ? "Hide password" : "Show password"}>
                      {showConfirm ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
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
                {isLoading ? "Creating account…" : (
                  <>Create Account <FiArrowRight className="w-4 h-4" /></>
                )}
              </button>
            </div>
          </form>

          {/* Sign in link */}
          <div data-animate className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px" style={{ backgroundColor: "#E2E8F0" }} />
            <span className="text-xs" style={{ color: "#94A3B8" }}>Already have an account?</span>
            <div className="flex-1 h-px" style={{ backgroundColor: "#E2E8F0" }} />
          </div>
          <div data-animate>
            <Link
              href="/auth/login"
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 cursor-pointer"
              style={{ border: "1.5px solid #166534", color: "#166534", backgroundColor: "transparent" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "#F0FDF4"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}
            >
              Sign in instead
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
