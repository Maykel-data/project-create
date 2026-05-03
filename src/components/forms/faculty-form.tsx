"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import FacultyStepOne from "./faculty-step-one";
import FacultyStepTwo from "./faculty-step-two";
import { registerFaculty } from "@/actions/register-faculty";
import type { FacultyStep1Data, FacultySubjectRow } from "@/lib/validations/faculty";

export interface FacultyFiles {
  profilePic: File | null;
  attachments: File[];
}

export default function FacultyForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [step1Data, setStep1Data] = useState<FacultyStep1Data | null>(null);
  const [files, setFiles] = useState<FacultyFiles>({
    profilePic: null,
    attachments: [],
  });
  const [isPending, startTransition] = useTransition();

  /* ---------------------------------------------------------------- */
  /*  Step 1 complete → store data + files, advance                    */
  /* ---------------------------------------------------------------- */
  const handleStep1 = (data: FacultyStep1Data, uploadedFiles: FacultyFiles) => {
    setStep1Data(data);
    setFiles(uploadedFiles);
    setStep(2);
  };

  /* ---------------------------------------------------------------- */
  /*  Step 2 complete → merge, build FormData, call server action      */
  /* ---------------------------------------------------------------- */
  const handleStep2 = (subjects: FacultySubjectRow[]) => {
    if (!step1Data) return;

    startTransition(async () => {
      const payload = {
        lastName: step1Data.lastName,
        firstName: step1Data.firstName,
        middleInitial: step1Data.middleInitial,
        email: step1Data.email,
        phone: step1Data.phone,
        address: step1Data.address,
        educationalAttainment: step1Data.educationalAttainment,
        password: step1Data.password,
        bankAccountNo: step1Data.bankAccountNo,
        bankName: step1Data.bankName,
        accountName: step1Data.accountName,
        subjects,
      };

      const fd = new FormData();
      fd.append("data", JSON.stringify(payload));
      if (files.profilePic) fd.append("profilePic", files.profilePic);
      files.attachments.forEach((file) => {
        fd.append("attachments", file);
      });

      const result = await registerFaculty(fd);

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
        <FacultyStepOne
          onComplete={handleStep1}
          defaultValues={step1Data}
          defaultFiles={files}
        />
      )}

      {step === 2 && (
        <FacultyStepTwo
          onComplete={handleStep2}
          onBack={() => setStep(1)}
          isPending={isPending}
        />
      )}
    </div>
  );
}
