"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authApi, schoolsApi } from "@/lib/api/endpoints";
import { apiClient, getErrorMessage } from "@/lib/api/client";
import { toast } from "sonner";
import type { School, Department, Programme, Qualification, AcademicLevel } from "@/types/api";

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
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

  // Fetch schools on mount
  useEffect(() => {
    const fetchSchools = async () => {
      try {
        const response = await schoolsApi.listSchools();
        setSchools(response.results);
      } catch (error) {
        toast.error("Failed to load schools");
      }
    };
    fetchSchools();
  }, []);

  // Dependent dropdown: School → Departments
  useEffect(() => {
    if (!formData.school_id) {
      setDepartments([]);
      return;
    }
    const fetchDepartments = async () => {
      try {
        const data = await schoolsApi.getDepartmentsBySchool(formData.school_id);
        setDepartments(data.results);
      } catch (error) {
        console.error(error);
      }
    };
    fetchDepartments();
  }, [formData.school_id]);

  // Dependent dropdown: Department → Programmes
  useEffect(() => {
    if (!formData.department_id) {
      setProgrammes([]);
      return;
    }
    const fetchProgrammes = async () => {
      try {
        const data = await schoolsApi.getProgrammesByDepartment(formData.department_id);
        setProgrammes(data.results);
      } catch (error) {
        console.error(error);
      }
    };
    fetchProgrammes();
  }, [formData.department_id]);

  // Dependent dropdown: Programme → Qualifications
  useEffect(() => {
    if (!formData.programme_id) {
      setQualifications([]);
      return;
    }
    const fetchQualifications = async () => {
      try {
        const data = await schoolsApi.getQualificationsByProgramme(formData.programme_id);
        setQualifications(data.results);
      } catch (error) {
        console.error(error);
      }
    };
    fetchQualifications();
  }, [formData.programme_id]);

  // Dependent dropdown: Qualification → Levels
  useEffect(() => {
    if (!formData.qualification_id) {
      setLevels([]);
      return;
    }
    const fetchLevels = async () => {
      try {
        const data = await schoolsApi.getLevelsByQualification(formData.qualification_id);
        setLevels(data.results);
      } catch (error) {
        console.error(error);
      }
    };
    fetchLevels();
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

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl">
        <div className="flex justify-center">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-2xl">K</span>
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
          Create your KOMOT account
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Register with your CUIB matricule number
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-2xl">
        <div className="bg-white py-8 px-4 shadow-lg sm:rounded-2xl sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Personal Information */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="matricule" className="block text-sm font-medium text-gray-700">
                  Matricule Number *
                </label>
                <input
                  id="matricule"
                  name="matricule"
                  type="text"
                  required
                  value={formData.matricule}
                  onChange={(e) =>
                    setFormData({ ...formData, matricule: e.target.value.toUpperCase() })
                  }
                  placeholder="e.g. 24SI-001010"
                  className="mt-1 appearance-none block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email (Optional)
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="mt-1 appearance-none block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label htmlFor="first_name" className="block text-sm font-medium text-gray-700">
                  First Name *
                </label>
                <input
                  id="first_name"
                  name="first_name"
                  type="text"
                  required
                  value={formData.first_name}
                  onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  className="mt-1 appearance-none block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label htmlFor="last_name" className="block text-sm font-medium text-gray-700">
                  Last Name *
                </label>
                <input
                  id="last_name"
                  name="last_name"
                  type="text"
                  required
                  value={formData.last_name}
                  onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                  className="mt-1 appearance-none block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>
            </div>

            {/* Academic Information */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Academic Information</h3>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="school_id" className="block text-sm font-medium text-gray-700">
                    School
                  </label>
                  <select
                    id="school_id"
                    name="school_id"
                    value={formData.school_id}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        school_id: e.target.value,
                        department_id: "",
                        programme_id: "",
                        qualification_id: "",
                        academic_level_id: "",
                      });
                    }}
                    className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  >
                    <option value="">Select a school</option>
                    {schools.map((school) => (
                      <option key={school.id} value={school.id}>
                        {school.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="department_id" className="block text-sm font-medium text-gray-700">
                    Department
                  </label>
                  <select
                    id="department_id"
                    name="department_id"
                    value={formData.department_id}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        department_id: e.target.value,
                        programme_id: "",
                        qualification_id: "",
                        academic_level_id: "",
                      });
                    }}
                    disabled={!formData.school_id || departments.length === 0}
                    className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <option value="">Select a department</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="programme_id" className="block text-sm font-medium text-gray-700">
                    Programme
                  </label>
                  <select
                    id="programme_id"
                    name="programme_id"
                    value={formData.programme_id}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        programme_id: e.target.value,
                        qualification_id: "",
                        academic_level_id: "",
                      });
                    }}
                    disabled={!formData.department_id || programmes.length === 0}
                    className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <option value="">Select a programme</option>
                    {programmes.map((prog) => (
                      <option key={prog.id} value={prog.id}>
                        {prog.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="qualification_id" className="block text-sm font-medium text-gray-700">
                    Qualification
                  </label>
                  <select
                    id="qualification_id"
                    name="qualification_id"
                    value={formData.qualification_id}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        qualification_id: e.target.value,
                        academic_level_id: "",
                      });
                    }}
                    disabled={!formData.programme_id || qualifications.length === 0}
                    className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <option value="">Select a qualification</option>
                    {qualifications.map((qual) => (
                      <option key={qual.id} value={qual.id}>
                        {qual.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="academic_level_id" className="block text-sm font-medium text-gray-700">
                    Academic Level
                  </label>
                  <select
                    id="academic_level_id"
                    name="academic_level_id"
                    value={formData.academic_level_id}
                    onChange={(e) => setFormData({ ...formData, academic_level_id: e.target.value })}
                    disabled={!formData.qualification_id || levels.length === 0}
                    className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <option value="">Select your level</option>
                    {levels.map((level) => (
                      <option key={level.id} value={level.id}>
                        {level.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Password */}
            <div className="border-t border-gray-200 pt-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Password *
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="mt-1 appearance-none block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  />
                </div>

                <div>
                  <label htmlFor="confirm_password" className="block text-sm font-medium text-gray-700">
                    Confirm Password *
                  </label>
                  <input
                    id="confirm_password"
                    name="confirm_password"
                    type="password"
                    required
                    value={formData.confirm_password}
                    onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
                    className="mt-1 appearance-none block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  />
                </div>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? "Creating account..." : "Create account"}
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Already have an account?</span>
              </div>
            </div>

            <div className="mt-6 text-center">
              <Link
                href="/auth/login"
                className="font-medium text-primary hover:text-primary/80"
              >
                Sign in instead
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
