"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { facultyStep1Schema, type FacultyStep1Data } from "@/lib/validations/faculty";
import type { FacultyFiles } from "./faculty-form";
import { File, ImageIcon, Plus, Upload, X } from "lucide-react";

interface Props {
  onComplete: (data: FacultyStep1Data, files: FacultyFiles) => void;
  defaultValues: FacultyStep1Data | null;
  defaultFiles: FacultyFiles;
}

export default function FacultyStepOne({ onComplete, defaultValues, defaultFiles }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FacultyStep1Data>({
    resolver: zodResolver(facultyStep1Schema),
    defaultValues: defaultValues ?? undefined,
  });

  const [profilePic, setProfilePic] = useState<File | null>(defaultFiles.profilePic);
  const [attachments, setAttachments] = useState<File[]>(defaultFiles.attachments);
  const [fileErrors, setFileErrors] = useState<Record<string, string>>({});

  const validateClientFile = (
    file: File,
    key: string,
    allowedTypes: string[],
    maxMB: number
  ) => {
    const errs = { ...fileErrors };
    if (!allowedTypes.includes(file.type)) {
      errs[key] = `Only ${allowedTypes.map((t) => t.split("/")[1].toUpperCase()).join("/")} allowed`;
      setFileErrors(errs);
      return false;
    }
    if (file.size > maxMB * 1024 * 1024) {
      errs[key] = `Max ${maxMB} MB`;
      setFileErrors(errs);
      return false;
    }
    delete errs[key];
    setFileErrors(errs);
    return true;
  };

  const onSubmit = (data: FacultyStep1Data) => {
    onComplete(data, { profilePic, attachments });
  };

  const validateAttachment = (file: File, existingFiles: File[]) => {
    if (file.type !== "application/pdf") {
      return "Only PDF files are allowed";
    }

    if (file.size > 5 * 1024 * 1024) {
      return "Each attachment must be 5 MB or below";
    }

    const alreadyAdded = existingFiles.some(
      (attachment) =>
        attachment.name === file.name &&
        attachment.size === file.size &&
        attachment.lastModified === file.lastModified
    );

    if (alreadyAdded) {
      return "That file is already attached";
    }

    return null;
  };

  const fieldClass = "mt-1.5";
  const errorClass = "mt-1 text-xs text-red-600";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="rounded-xl border border-neutral-200 bg-white p-6">
        <h3 className="mb-4 text-lg font-semibold text-neutral-900">Personal Information</h3>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="lastName">Last Name *</Label>
            <Input id="lastName" {...register("lastName")} className={fieldClass} />
            {errors.lastName && <p className={errorClass}>{errors.lastName.message}</p>}
          </div>
          <div>
            <Label htmlFor="firstName">First Name *</Label>
            <Input id="firstName" {...register("firstName")} className={fieldClass} />
            {errors.firstName && <p className={errorClass}>{errors.firstName.message}</p>}
          </div>
          <div>
            <Label htmlFor="middleInitial">M.I.</Label>
            <Input id="middleInitial" {...register("middleInitial")} maxLength={2} className={fieldClass} />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="email">Email *</Label>
            <Input id="email" type="email" {...register("email")} className={fieldClass} />
            {errors.email && <p className={errorClass}>{errors.email.message}</p>}
          </div>
          <div>
            <Label htmlFor="phone">Phone *</Label>
            <Input id="phone" {...register("phone")} className={fieldClass} />
            {errors.phone && <p className={errorClass}>{errors.phone.message}</p>}
          </div>
        </div>

        <div className="mt-4">
          <Label htmlFor="address">Address *</Label>
          <Input id="address" {...register("address")} className={fieldClass} />
          {errors.address && <p className={errorClass}>{errors.address.message}</p>}
        </div>

        <div className="mt-4">
          <Label htmlFor="educationalAttainment">Educational Attainment *</Label>
          <Input
            id="educationalAttainment"
            placeholder="e.g. BSIT, BSED, MA Education"
            {...register("educationalAttainment")}
            className={fieldClass}
          />
          {errors.educationalAttainment && (
            <p className={errorClass}>{errors.educationalAttainment.message}</p>
          )}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="password">Password *</Label>
            <Input id="password" type="password" {...register("password")} className={fieldClass} />
            {errors.password && <p className={errorClass}>{errors.password.message}</p>}
          </div>
          <div>
            <Label htmlFor="confirmPassword">Confirm Password *</Label>
            <Input
              id="confirmPassword"
              type="password"
              {...register("confirmPassword")}
              className={fieldClass}
            />
            {errors.confirmPassword && (
              <p className={errorClass}>{errors.confirmPassword.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* File Uploads */}
      <div className="rounded-xl border border-neutral-200 bg-white p-6">
        <h3 className="mb-4 text-lg font-semibold text-neutral-900">File Uploads</h3>

        <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
          {/* Profile Picture */}
          <div>
            <div className="flex items-center justify-between gap-3">
              <Label>Profile Picture</Label>
              <label className="inline-flex w-fit cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 transition hover:border-neutral-400 hover:text-neutral-900">
                <Upload className="h-4 w-4" />
                Upload
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f && validateClientFile(f, "profilePic", ["image/jpeg", "image/png"], 2)) {
                      setProfilePic(f);
                    }
                    e.currentTarget.value = "";
                  }}
                />
              </label>
            </div>
            <p className="mt-2 text-xs text-neutral-500">JPG/PNG, max 2 MB</p>
            <div className="mt-3 space-y-2">
              {profilePic ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <ImageIcon className="h-4 w-4 shrink-0 text-neutral-500" />
                    <span className="truncate text-sm text-neutral-800">{profilePic.name}</span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 shrink-0 p-0 text-neutral-500 hover:text-red-600"
                    onClick={() => setProfilePic(null)}
                  >
                    <X className="h-4 w-4" />
                    <span className="sr-only">Remove profile picture</span>
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-neutral-400">No file selected</p>
              )}
            </div>
            {fileErrors.profilePic && <p className={errorClass}>{fileErrors.profilePic}</p>}
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <Label>Attachments</Label>
                <p className="mt-2 text-xs text-neutral-500">
                  PDF only, max 5 MB each
                </p>
              </div>
              <label className="inline-flex w-fit cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 transition hover:border-neutral-400 hover:text-neutral-900">
                <Plus className="h-4 w-4" />
                Add file
                <input
                  type="file"
                  accept="application/pdf"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const selectedFiles = Array.from(e.target.files ?? []);
                    if (selectedFiles.length === 0) {
                      return;
                    }

                    const nextErrors: string[] = [];
                    const validFiles: File[] = [];
                    const seenFiles = [...attachments];

                    for (const file of selectedFiles) {
                      const error = validateAttachment(file, seenFiles);
                      if (error) {
                        nextErrors.push(`${file.name}: ${error}`);
                        continue;
                      }
                      validFiles.push(file);
                      seenFiles.push(file);
                    }

                    setFileErrors((current) => {
                      const updated = { ...current };
                      if (nextErrors.length > 0) {
                        updated.attachments = nextErrors.join(" ");
                      } else {
                        delete updated.attachments;
                      }
                      return updated;
                    });

                    if (validFiles.length > 0) {
                      setAttachments((current) => [...current, ...validFiles]);
                    }

                    e.currentTarget.value = "";
                  }}
                />
              </label>
            </div>

            <div className="mt-4 space-y-2">
              {attachments.length === 0 ? (
                <p className="text-sm text-neutral-400">No files attached</p>
              ) : (
                attachments.map((file, index) => (
                  <div
                    key={`${file.name}-${file.lastModified}-${index}`}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <File className="h-4 w-4 shrink-0 text-neutral-500" />
                      <span className="truncate text-sm text-neutral-800">{file.name}</span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 shrink-0 p-0 text-neutral-500 hover:text-red-600"
                      onClick={() => {
                        setAttachments((current) => current.filter((_, currentIndex) => currentIndex !== index));
                        setFileErrors((current) => {
                          const updated = { ...current };
                          delete updated.attachments;
                          return updated;
                        });
                      }}
                    >
                      <X className="h-4 w-4" />
                      <span className="sr-only">Remove {file.name}</span>
                    </Button>
                  </div>
                ))
              )}
            </div>
            {fileErrors.attachments && <p className={errorClass}>{fileErrors.attachments}</p>}
          </div>
        </div>
      </div>

      {/* Bank Details */}
      <div className="rounded-xl border border-neutral-200 bg-white p-6">
        <h3 className="mb-4 text-lg font-semibold text-neutral-900">Bank Details</h3>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="bankAccountNo">Account No. *</Label>
            <Input id="bankAccountNo" {...register("bankAccountNo")} className={fieldClass} />
            {errors.bankAccountNo && <p className={errorClass}>{errors.bankAccountNo.message}</p>}
          </div>
          <div>
            <Label htmlFor="bankName">Bank Name *</Label>
            <Input id="bankName" {...register("bankName")} className={fieldClass} />
            {errors.bankName && <p className={errorClass}>{errors.bankName.message}</p>}
          </div>
          <div>
            <Label htmlFor="accountName">Account Name *</Label>
            <Input id="accountName" {...register("accountName")} className={fieldClass} />
            {errors.accountName && <p className={errorClass}>{errors.accountName.message}</p>}
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" size="lg" id="faculty-step1-next">
          Next — Subjects
        </Button>
      </div>
    </form>
  );
}
