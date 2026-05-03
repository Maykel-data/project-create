import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, GraduationCap } from "lucide-react";
import StudentForm from "@/components/forms/student-form";

export const metadata: Metadata = {
  title: "Student Enrollment — Inter Learn Hub",
  description: "Enroll as a student at Inter Learn Hub.",
};

export default function StudentRegisterPage() {
  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Mini header */}
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-900 transition"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>
          <Link href="/" className="flex items-center gap-2 font-semibold text-neutral-900">
            <GraduationCap className="h-5 w-5" />
            Inter Learn Hub
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
            Student Enrollment
          </h1>
          <p className="mt-1 text-neutral-500">
            Your Student ID will be auto-generated upon successful enrollment.
          </p>
        </div>

        <StudentForm />
      </main>
    </div>
  );
}
