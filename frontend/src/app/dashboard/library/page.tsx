"use client";

import Link from "next/link";
import DocumentCard from "@/components/dashboard/DocumentCard";

// Mock data - replace with actual API calls
const referenceMaterials = [
  {
    id: 1,
    title: "Introduction to Computer Science",
    author: "Dr. John Smith",
    metadata: "Updated 2 days ago",
  },
  {
    id: 2,
    title: "Data Structures and Algorithms",
    author: "Prof. Sarah Johnson",
    metadata: "Updated 1 week ago",
  },
  {
    id: 3,
    title: "Database Management Systems",
    author: "Dr. Michael Brown",
    metadata: "Updated 3 days ago",
  },
];

const questionBank = [
  {
    id: 1,
    title: "CSC 201 - Past Questions 2023",
    author: "CUIB IT Club",
    metadata: "120 questions",
  },
  {
    id: 2,
    title: "MAT 101 - Midterm Practice",
    author: "Mathematics Department",
    metadata: "85 questions",
  },
  {
    id: 3,
    title: "ENG 102 - Final Exam Prep",
    author: "English Department",
    metadata: "95 questions",
  },
];

const referenceProjects = [
  {
    id: 1,
    title: "Library Management System",
    author: "Final Year Project 2023",
    metadata: "Full Stack Development",
  },
  {
    id: 2,
    title: "E-Commerce Platform Design",
    author: "Software Engineering Team",
    metadata: "React & Node.js",
  },
  {
    id: 3,
    title: "Mobile Banking Application",
    author: "Mobile Development Class",
    metadata: "Flutter & Firebase",
  },
];

export default function LibraryPage() {
  return (
    <div className="p-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-text mb-2">Library</h1>
        <p className="text-text-muted">
          Access reference materials, past questions, and student projects
        </p>
      </div>

      {/* Reference Materials Section */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-text">Reference materials</h2>
          <Link
            href="/dashboard/library/reference-materials"
            className="text-primary hover:text-primary-light text-sm font-medium transition-colors"
          >
            View more
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {referenceMaterials.map((item) => (
            <DocumentCard
              key={item.id}
              title={item.title}
              author={item.author}
              metadata={item.metadata}
              onDownload={() => console.log("Download:", item.title)}
            />
          ))}
        </div>
      </section>

      {/* Question Bank Section */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-text">Question Bank</h2>
          <Link
            href="/dashboard/library/question-bank"
            className="text-primary hover:text-primary-light text-sm font-medium transition-colors"
          >
            View more
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {questionBank.map((item) => (
            <DocumentCard
              key={item.id}
              title={item.title}
              author={item.author}
              metadata={item.metadata}
              onDownload={() => console.log("Download:", item.title)}
            />
          ))}
        </div>
      </section>

      {/* Reference Projects Section */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-text">Reference Projects</h2>
          <Link
            href="/dashboard/library/reference-projects"
            className="text-primary hover:text-primary-light text-sm font-medium transition-colors"
          >
            View more
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {referenceProjects.map((item) => (
            <DocumentCard
              key={item.id}
              title={item.title}
              author={item.author}
              metadata={item.metadata}
              onDownload={() => console.log("Download:", item.title)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
