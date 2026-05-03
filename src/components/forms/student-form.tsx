"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import StudentStepOne from "./student-step-one";
import StudentStepTwo from "./student-step-two";
import { registerStudent } from "@/actions/register-student";
import type { StudentStep1Data, StudentSubjectRow } from "@/lib/validations/student";

export default function StudentForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [step1Data, setStep1Data] = useState<StudentStep1Data | null>(null);
  const [profilePic, setProfilePic] = useState<File | null>(null);
  const [isPending, startTransition] = useTransition();

  /* Step 1 → store data + pic */
  const handleStep1 = (data: StudentStep1Data, pic: File | null) => {
    setStep1Data(data);
    setProfilePic(pic);
    setStep(2);
  };

  /* Step 2 → merge, submit */
  const handleStep2 = (subjects: StudentSubjectRow[]) => {
    if (!step1Data) return;

    startTransition(async () => {
      const payload = {
        lastName: step1Data.lastName,
        firstName: step1Data.firstName,
        middleInitial: step1Data.middleInitial,
        gradeLevel: step1Data.gradeLevel,
        password: step1Data.password,
        subjects,
      };

      const fd = new FormData();
      fd.append("data", JSON.stringify(payload));
      if (profilePic) fd.append("profilePic", profilePic);

      const result = await registerStudent(fd);

      if (result.success) {
        toast.success(result.message);
        router.push("/");
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <div className="mx-auto w-full max-w-2xl">
      {/* Step indicator */}
      <div className="mb-8 flex items-center justify-center gap-3">
        {[1, 2].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                step >= s
                  ? "bg-neutral-900 text-white"
                  : "border border-neutral-300 text-neutral-400"
              }`}
            >
              {s}
            </div>
            <span
              className={`text-sm ${
                step >= s ? "font-medium text-neutral-900" : "text-neutral-400"
              }`}
            >
              {s === 1 ? "Personal Info" : "Subjects"}
            </span>
            {s < 2 && <div className="mx-2 h-px w-12 bg-neutral-300" />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <StudentStepOne
          onComplete={handleStep1}
          defaultValues={step1Data}
          defaultPic={profilePic}
        />
      )}

      {step === 2 && (
        <StudentStepTwo
          onComplete={handleStep2}
          onBack={() => setStep(1)}
          isPending={isPending}
        />
      )}
    </div>
  );
}
