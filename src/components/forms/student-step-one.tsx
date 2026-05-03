"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { studentStep1Schema, type StudentStep1Data } from "@/lib/validations/student";
import { Upload } from "lucide-react";

const GRADE_LEVELS = [
  "G1","G2","G3","G4","G5","G6","G7","G8","G9","G10","G11","G12",
] as const;

interface Props {
  onComplete: (data: StudentStep1Data, pic: File | null) => void;
  defaultValues: StudentStep1Data | null;
  defaultPic: File | null;
}

export default function StudentStepOne({ onComplete, defaultValues, defaultPic }: Props) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<StudentStep1Data>({
    resolver: zodResolver(studentStep1Schema),
    defaultValues: defaultValues ?? undefined,
  });

  const [profilePic, setProfilePic] = useState<File | null>(defaultPic);
  const [fileError, setFileError] = useState<string | null>(null);

  const handleFile = (file: File) => {
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setFileError("Only JPG/PNG allowed");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFileError("Max 2 MB");
      return;
    }
    setFileError(null);
    setProfilePic(file);
  };

  const handleGradeChange = (value: string | null) => {
    if (value) {
      setValue("gradeLevel", value as StudentStep1Data["gradeLevel"], {
        shouldValidate: true,
      });
    }
  };

  const onSubmit = (data: StudentStep1Data) => {
    onComplete(data, profilePic);
  };

  const errorClass = "mt-1 text-xs text-red-600";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="rounded-xl border border-neutral-200 bg-white p-6">
        <h3 className="mb-4 text-lg font-semibold text-neutral-900">Personal Information</h3>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="lastName">Last Name *</Label>
            <Input id="lastName" {...register("lastName")} className="mt-1.5" />
            {errors.lastName && <p className={errorClass}>{errors.lastName.message}</p>}
          </div>
          <div>
            <Label htmlFor="firstName">First Name *</Label>
            <Input id="firstName" {...register("firstName")} className="mt-1.5" />
            {errors.firstName && <p className={errorClass}>{errors.firstName.message}</p>}
          </div>
          <div>
            <Label htmlFor="middleInitial">M.I.</Label>
            <Input id="middleInitial" {...register("middleInitial")} maxLength={2} className="mt-1.5" />
          </div>
        </div>

        <div className="mt-4">
          <Label>Grade Level *</Label>
          <Select
            defaultValue={defaultValues?.gradeLevel}
            onValueChange={handleGradeChange}
          >
            <SelectTrigger className="mt-1.5">
              <SelectValue placeholder="Select grade level" />
            </SelectTrigger>
            <SelectContent>
              {GRADE_LEVELS.map((g) => (
                <SelectItem key={g} value={g}>
                  Grade {g.replace("G", "")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.gradeLevel && <p className={errorClass}>{errors.gradeLevel.message}</p>}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="password">Password *</Label>
            <Input id="password" type="password" {...register("password")} className="mt-1.5" />
            {errors.password && <p className={errorClass}>{errors.password.message}</p>}
          </div>
          <div>
            <Label htmlFor="confirmPassword">Confirm Password *</Label>
            <Input
              id="confirmPassword"
              type="password"
              {...register("confirmPassword")}
              className="mt-1.5"
            />
            {errors.confirmPassword && (
              <p className={errorClass}>{errors.confirmPassword.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Profile Picture */}
      <div className="rounded-xl border border-neutral-200 bg-white p-6">
        <h3 className="mb-4 text-lg font-semibold text-neutral-900">Profile Picture</h3>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-neutral-200 p-6 text-center transition hover:border-neutral-400">
          <Upload className="mb-2 h-6 w-6 text-neutral-400" />
          <span className="text-sm text-neutral-500">
            {profilePic ? profilePic.name : "Click to upload — JPG/PNG, max 2 MB"}
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
        </label>
        {fileError && <p className={errorClass}>{fileError}</p>}
      </div>

      <div className="flex justify-end">
        <Button type="submit" size="lg" id="student-step1-next">
          Next — Subjects
        </Button>
      </div>
    </form>
  );
}
