// myCUIB API Types
// Matches Django backend models

export interface User {
  id: string;
  matricule: string;
  first_name: string;
  last_name: string;
  email: string;
  role: "student" | "content_admin" | "admin" | "superadmin";
  is_verified: boolean;
  date_joined: string;
  profile?: StudentProfile;
}

export interface StudentProfile {
  school_id: string | null;
  school_name: string | null;
  department_id: string | null;
  department_name: string | null;
  programme_id: string | null;
  programme_name: string | null;
  qualification_id: string | null;
  qualification_name: string | null;
  academic_level_id: string | null;
  academic_level_name: string | null;
  bio: string;
  avatar: string | null;
  updated_at: string;
}

export interface School {
  id: string;
  name: string;
  short_name: string;
  description: string;
  is_active: boolean;
  order: number;
  departments: Department[];
}

export interface Department {
  id: string;
  name: string;
  short_name: string;
  school_id: string;
  programmes?: Programme[];
}

export interface Programme {
  id: string;
  name: string;
  short_name: string;
  department_id: string;
  school_id: string;
  qualifications?: Qualification[];
}

export interface Qualification {
  id: string;
  name: string;
  short_name: string;
  order: number;
  levels?: AcademicLevel[];
}

export interface AcademicLevel {
  id: string;
  name: string;
  order: number;
}

export interface QuestionPaper {
  id: string;
  school_id: string | null;
  school_name: string | null;
  department_id: string | null;
  department_name: string | null;
  course_id: string | null;
  course_title: string | null;
  course_code: string | null;
  academic_year_id: string | null;
  academic_year_name: string | null;
  semester_id: string | null;
  semester_name: string | null;
  exam_type_id: string | null;
  exam_type_name: string | null;
  file_name: string;
  file_size: number;
  file_size_kb: number;
  status: string;
  download_count: number;
  created_at: string;
  approved_at: string | null;
  preview_url: string | null;
  thumbnail_url: string | null;
}

export interface ReferenceMaterial {
  id: string;
  title: string;
  description: string;
  author: string;
  publisher: string;
  school_name: string | null;
  department_name: string | null;
  course_title: string | null;
  academic_year_name: string | null;
  category_name: string | null;
  file_name: string;
  file_size_kb: number;
  download_count: number;
  created_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  is_pinned: boolean;
  status: string;
  category_name: string | null;
  category_color: string | null;
  published_at: string;
  created_at: string;
}

export interface StudentGuide {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  category_name: string | null;
  helpful_count: number;
  updated_at: string;
}

export interface StudentGuideDetail extends StudentGuide {
  steps: GuideStep[];
  attachments: GuideAttachment[];
  status: string;
  created_at: string;
}

export interface GuideStep {
  id: string;
  order: number;
  title: string;
  content: string;
  screenshot_file_name: string | null;
}

export interface GuideAttachment {
  id: string;
  title: string;
  file_name: string;
  file_size: number;
}

export interface DashboardStats {
  total_papers: number;
  recent_papers: Array<{
    id: string;
    code: string;
    title: string;
    year: string;
    school: string;
    downloads: number;
    preview_url: string | null;
  }>;
  popular_papers: Array<{
    id: string;
    code: string;
    title: string;
    downloads: number;
  }>;
  student: {
    matricule: string;
    name: string;
    school: string;
    programme: string;
    level: string;
  };
}

// API Response wrappers
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface AuthResponse {
  user: User;
  access: string;
  refresh: string;
}

export interface ApiError {
  detail?: string;
  [key: string]: any;
}
