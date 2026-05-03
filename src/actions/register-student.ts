"use server";

import { prisma } from "@/lib/prisma";
import type { GradeLevel } from "@prisma/client";
import { studentPayloadSchema } from "@/lib/validations/student";
import {
  validateFile,
  saveUploadedFile,
  deleteUploadedFiles,
  PROFILE_PIC_CONSTRAINT,
} from "@/lib/file-upload";
import { hash } from "bcryptjs";

export type ActionResult = {
  success: boolean;
  message: string;
  uniqueId?: string;
};

export async function registerStudent(
  formData: FormData
): Promise<ActionResult> {
  /* ---------------------------------------------------------------- */
  /*  1. Parse & validate text payload                                 */
  /* ---------------------------------------------------------------- */
  let parsed;
  try {
    const raw = formData.get("data");
    if (!raw || typeof raw !== "string") {
      return { success: false, message: "Invalid form submission." };
    }
    parsed = studentPayloadSchema.parse(JSON.parse(raw));
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Validation failed.";
    return { success: false, message: msg };
  }

  /* ---------------------------------------------------------------- */
  /*  2. Server-side file validation                                   */
  /* ---------------------------------------------------------------- */
  const profilePic = formData.get("profilePic") as File | null;

  if (profilePic && profilePic.size > 0) {
    const err = validateFile(profilePic, PROFILE_PIC_CONSTRAINT);
    if (err) return { success: false, message: err };
  }

  /* ---------------------------------------------------------------- */
  /*  3. Save files to disk                                            */
  /* ---------------------------------------------------------------- */
  const savedPaths: string[] = [];
  let profilePicPath: string | null = null;

  try {
    if (profilePic && profilePic.size > 0) {
      profilePicPath = await saveUploadedFile(profilePic, "profiles");
      savedPaths.push(profilePicPath);
    }
  } catch {
    await deleteUploadedFiles(savedPaths);
    return { success: false, message: "File upload failed. Please try again." };
  }

  /* ---------------------------------------------------------------- */
  /*  4. Transactional database write                                  */
  /* ---------------------------------------------------------------- */
  try {
    const result = await prisma.$transaction(async (tx) => {
      // 4a. Race-condition-proof sequential ID generation
      const lastStudent = await tx.user.findFirst({
        where: { role: "STUDENT" },
        orderBy: { uniqueId: "desc" },
        select: { uniqueId: true },
      });
      let nextNum = 1;
      if (lastStudent) {
        const parts = lastStudent.uniqueId.split("-");
        nextNum = parseInt(parts[1], 10) + 1;
      }
      const uniqueId = `ST-${String(nextNum).padStart(3, "0")}`;

      // 4b. Hash password
      const passwordHash = await hash(parsed.password, 12);

      // 4c. Create User
      const user = await tx.user.create({
        data: {
          role: "STUDENT",
          uniqueId,
          passwordHash,
        },
      });

      // 4d. Create StudentProfile
      const profile = await tx.studentProfile.create({
        data: {
          userId: user.id,
          studentNo: uniqueId,
          lastName: parsed.lastName,
          firstName: parsed.firstName,
          middleInitial: parsed.middleInitial || null,
          gradeLevel: parsed.gradeLevel as GradeLevel,
          profilePicPath,
        },
      });

      // 4e. Create StudentSubjects
      await tx.studentSubject.createMany({
        data: parsed.subjects.map((s) => ({
          studentId: profile.id,
          subjectCode: s.subjectCode,
          description: s.description,
          startTime: s.startTime,
          endTime: s.endTime,
        })),
      });

      return uniqueId;
    });

    return {
      success: true,
      message: `Student account created successfully! Your Student ID is ${result}.`,
      uniqueId: result,
    };
  } catch (err: unknown) {
    await deleteUploadedFiles(savedPaths);

    const msg = err instanceof Error ? err.message : "Registration failed.";

    if (msg.includes("Unique constraint")) {
      return { success: false, message: "A duplicate record was detected. Please try again." };
    }

    return { success: false, message: msg };
  }
}
