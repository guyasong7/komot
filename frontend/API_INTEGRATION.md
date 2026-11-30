# API Integration Guide

This guide shows how to connect the UI components to the KOMOT backend API.

## API Base URL
```typescript
const API_BASE_URL = "http://3.80.78.2/api";
```

## Library Page Integration

### Current Implementation (Mock Data)
Located at: `/src/app/dashboard/library/page.tsx`

### Expected API Endpoints

#### 1. Get Reference Materials
```typescript
GET /api/library/reference-materials?limit=3

Response:
{
  "data": [
    {
      "id": string,
      "title": string,
      "author": string,
      "updatedAt": string,
      "downloadUrl": string
    }
  ],
  "total": number
}
```

#### 2. Get Question Bank
```typescript
GET /api/library/question-bank?limit=3

Response:
{
  "data": [
    {
      "id": string,
      "title": string,
      "source": string,
      "questionCount": number,
      "downloadUrl": string
    }
  ],
  "total": number
}
```

#### 3. Get Reference Projects
```typescript
GET /api/library/reference-projects?limit=3

Response:
{
  "data": [
    {
      "id": string,
      "title": string,
      "team": string,
      "technologies": string,
      "downloadUrl": string
    }
  ],
  "total": number
}
```

### Integration Steps

#### 1. Create API Client

Create `/src/lib/api/client.ts`:

```typescript
import axios from "axios";

const apiClient = axios.create({
  baseURL: "http://3.80.78.2/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Add auth token interceptor
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiClient;
```

#### 2. Create Library Service

Create `/src/lib/api/library.ts`:

```typescript
import apiClient from "./client";

export interface Document {
  id: string;
  title: string;
  author?: string;
  metadata?: string;
  downloadUrl?: string;
}

export const libraryService = {
  async getReferenceMaterials(limit = 3): Promise<Document[]> {
    const { data } = await apiClient.get("/library/reference-materials", {
      params: { limit },
    });
    return data.data;
  },

  async getQuestionBank(limit = 3): Promise<Document[]> {
    const { data } = await apiClient.get("/library/question-bank", {
      params: { limit },
    });
    return data.data;
  },

  async getReferenceProjects(limit = 3): Promise<Document[]> {
    const { data } = await apiClient.get("/library/reference-projects", {
      params: { limit },
    });
    return data.data;
  },

  async downloadDocument(documentId: string): Promise<Blob> {
    const { data } = await apiClient.get(`/library/download/${documentId}`, {
      responseType: "blob",
    });
    return data;
  },
};
```

#### 3. Update Library Page to Use API

Replace the mock data in `/src/app/dashboard/library/page.tsx`:

```typescript
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DocumentCard from "@/components/dashboard/DocumentCard";
import { libraryService, type Document } from "@/lib/api/library";

export default function LibraryPage() {
  const [referenceMaterials, setReferenceMaterials] = useState<Document[]>([]);
  const [questionBank, setQuestionBank] = useState<Document[]>([]);
  const [referenceProjects, setReferenceProjects] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [materials, questions, projects] = await Promise.all([
          libraryService.getReferenceMaterials(3),
          libraryService.getQuestionBank(3),
          libraryService.getReferenceProjects(3),
        ]);

        setReferenceMaterials(materials);
        setQuestionBank(questions);
        setReferenceProjects(projects);
      } catch (error) {
        console.error("Failed to fetch library data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const handleDownload = async (documentId: string, title: string) => {
    try {
      const blob = await libraryService.downloadDocument(documentId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = title;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Rest of the component remains the same */}
      {/* Replace the map functions to use the state variables */}
    </div>
  );
}
```

#### 4. Using React Query (Recommended)

For better caching and error handling, use React Query:

```typescript
"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import DocumentCard from "@/components/dashboard/DocumentCard";
import { libraryService } from "@/lib/api/library";

export default function LibraryPage() {
  const { data: referenceMaterials, isLoading: loadingMaterials } = useQuery({
    queryKey: ["reference-materials"],
    queryFn: () => libraryService.getReferenceMaterials(3),
  });

  const { data: questionBank, isLoading: loadingQuestions } = useQuery({
    queryKey: ["question-bank"],
    queryFn: () => libraryService.getQuestionBank(3),
  });

  const { data: referenceProjects, isLoading: loadingProjects } = useQuery({
    queryKey: ["reference-projects"],
    queryFn: () => libraryService.getReferenceProjects(3),
  });

  const isLoading = loadingMaterials || loadingQuestions || loadingProjects;

  // Rest of component...
}
```

## Dashboard Stats Integration

### Expected API Endpoint

```typescript
GET /api/dashboard/stats

Response:
{
  "totalCourses": number,
  "pendingAssignments": number,
  "attendancePercentage": number,
  "cgpa": number,
  "recentActivity": [
    {
      "id": string,
      "type": "assignment" | "grade" | "announcement",
      "courseCode": string,
      "courseName": string,
      "message": string,
      "timestamp": string
    }
  ]
}
```

## Authentication Integration

### Login Flow

```typescript
// /src/lib/api/auth.ts
export const authService = {
  async login(email: string, password: string) {
    const { data } = await apiClient.post("/auth/login", {
      email,
      password,
    });
    
    localStorage.setItem("auth_token", data.token);
    return data;
  },

  async register(userData: RegisterData) {
    const { data } = await apiClient.post("/auth/register", userData);
    return data;
  },

  logout() {
    localStorage.removeItem("auth_token");
  },
};
```

## Error Handling

Add a global error handler:

```typescript
// /src/lib/api/client.ts
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to login
      window.location.href = "/auth/login";
    }
    return Promise.reject(error);
  }
);
```

## Testing API Integration

1. Check if the backend is running:
```bash
curl http://3.80.78.2/api/health
```

2. Test authentication:
```bash
curl -X POST http://3.80.78.2/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@cuib.edu","password":"password"}'
```

3. Test library endpoints with token:
```bash
curl http://3.80.78.2/api/library/reference-materials?limit=3 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Next Steps

1. Confirm actual API endpoint structure with backend team
2. Create API service files in `/src/lib/api/`
3. Add React Query provider to root layout
4. Update pages to use API services
5. Add error boundaries for failed requests
6. Implement loading states
7. Add toast notifications for success/error messages
