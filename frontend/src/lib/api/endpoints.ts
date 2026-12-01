import { apiClient } from "./client";
import type {
  User,
  AuthResponse,
  School,
  Department,
  Programme,
  Qualification,
  AcademicLevel,
  QuestionPaper,
  ReferenceMaterial,
  Announcement,
  StudentGuide,
  StudentGuideDetail,
  PaginatedResponse,
  DashboardStats,
} from "@/types/api";

// ============ Authentication ============
export const authApi = {
  login: (matricule: string, password: string) =>
    apiClient.post<AuthResponse>("/api/auth/login/", { matricule, password }),

  register: (data: {
    matricule: string;
    first_name: string;
    last_name: string;
    email?: string;
    password: string;
    confirm_password: string;
    school_id?: string;
    department_id?: string;
    programme_id?: string;
    qualification_id?: string;
    academic_level_id?: string;
  }) => apiClient.post<AuthResponse>("/api/auth/register/", data),

  logout: (refresh: string) =>
    apiClient.post("/api/auth/logout/", { refresh }),

  getMe: () => apiClient.get<User>("/api/auth/me/"),

  updateProfile: (data: Partial<User>) =>
    apiClient.patch<User>("/api/auth/me/", data),

  changePassword: (data: {
    old_password: string;
    new_password: string;
    confirm_new_password: string;
  }) => apiClient.post("/api/auth/change-password/", data),
};

// ============ Schools & Academic Structure ============
export const schoolsApi = {
  listSchools: () =>
    apiClient.get<PaginatedResponse<School>>("/api/schools/"),

  getDepartmentsBySchool: (schoolId: string) =>
    apiClient.get<PaginatedResponse<Department>>(`/api/schools/${schoolId}/departments/`),

  getProgrammesByDepartment: (deptId: string) =>
    apiClient.get<PaginatedResponse<Programme>>(`/api/schools/departments/${deptId}/programmes/`),

  getQualificationsByProgramme: (progId: string) =>
    apiClient.get<PaginatedResponse<Qualification>>(`/api/schools/programmes/${progId}/qualifications/`),

  getLevelsByQualification: (qualId: string) =>
    apiClient.get<PaginatedResponse<AcademicLevel>>(`/api/schools/qualifications/${qualId}/levels/`),
};

// ============ Question Bank ============
export const questionBankApi = {
  listPapers: (params?: {
    school?: string;
    department?: string;
    course?: string;
    year?: string;
    semester?: string;
    page?: number;
    search?: string;
  }) => apiClient.get<PaginatedResponse<QuestionPaper>>("/api/question-bank/", params),

  getDashboardStats: () =>
    apiClient.get<DashboardStats>("/api/question-bank/dashboard/stats/"),

  submitPaper: (formData: FormData) =>
    apiClient.upload("/api/question-bank/submit/", formData),

  downloadPaper: (paperId: string) =>
    apiClient.get<{ url: string; file_name: string }>(
      `/api/question-bank/${paperId}/download/`
    ),

  reportPaper: (paperId: string, data: { reason: string; details?: string }) =>
    apiClient.post(`/api/question-bank/${paperId}/report/`, data),
};

// ============ Library / Academic Resources ============
export const libraryApi = {
  listMaterials: (params?: {
    school?: string;
    department?: string;
    course?: string;
    page?: number;
    search?: string;
  }) => apiClient.get<PaginatedResponse<ReferenceMaterial>>("/api/library/materials/", params),

  downloadMaterial: (materialId: string) =>
    apiClient.get<{ url: string; file_name: string }>(
      `/api/library/materials/${materialId}/download/`
    ),

  toggleBookmark: (data: { resource_type: string; resource_id: string }) =>
    apiClient.post<{ bookmarked: boolean }>("/api/library/bookmarks/", data),
};

// ============ Student Guides ============
export const guidesApi = {
  listGuides: (params?: { category__slug?: string; search?: string; page?: number }) =>
    apiClient.get<PaginatedResponse<StudentGuide>>("/api/guides/", params),

  getGuide: (slug: string) =>
    apiClient.get<StudentGuideDetail>(`/api/guides/${slug}/`),

  markHelpful: (guideId: string) =>
    apiClient.post<{ helpful: boolean }>(`/api/guides/${guideId}/helpful/`),
};

// ============ Announcements ============
export const announcementsApi = {
  listAnnouncements: (params?: { page?: number }) =>
    apiClient.get<PaginatedResponse<Announcement>>("/api/announcements/", params),

  getAnnouncement: (id: string) =>
    apiClient.get<Announcement>(`/api/announcements/${id}/`),
};

// ============ Document Scanner ============
export const scannerApi = {
  scanReceipt: (formData: FormData) =>
    apiClient.upload<{ scan_id: string; status: string }>(
      "/api/scanner/scan/",
      formData
    ),

  getScanStatus: (scanId: string) =>
    apiClient.get(`/api/scanner/scans/${scanId}/`),

  listScans: () => apiClient.get("/api/scanner/scans/"),
};
