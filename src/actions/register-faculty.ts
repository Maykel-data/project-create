"use server";

import { prisma } from "@/lib/prisma";
import { facultyPayloadSchema } from "@/lib/validations/faculty";
import { detectTimeConflicts, type TimeSlot } from "@/lib/time-conflict";
import {
  validateFile,
  saveUploadedFile,
  deleteUploadedFiles,
  PROFILE_PIC_CONSTRAINT,
  ATTACHMENT_CONSTRAINT,
} from "@/lib/file-upload";
import { hash } from "bcryptjs";

export type ActionResult = {
  success: boolean;
  message: string;
  uniqueId?: string;
};

export async function registerFaculty(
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
    parsed = facultyPayloadSchema.parse(JSON.parse(raw));
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Validation failed.";
    return { success: false, message: msg };
  }

  /* ---------------------------------------------------------------- */
  /*  2. Server-side file validation                                   */
  /* ---------------------------------------------------------------- */
  const profilePic = formData.get("profilePic") as File | null;
  const attachments = formData
    .getAll("attachments")
    .filter((value): value is File => value instanceof File && value.size > 0);

  if (profilePic && profilePic.size > 0) {
    const err = validateFile(profilePic, PROFILE_PIC_CONSTRAINT);
    if (err) return { success: false, message: err };
  }
  for (const attachment of attachments) {
    const err = validateFile(attachment, ATTACHMENT_CONSTRAINT);
    if (err) {
      return { success: false, message: `${attachment.name}: ${err}` };
    }
  }

  const uniqueAttachmentKeys = new Set<string>();
  for (const attachment of attachments) {
    const fileKey = `${attachment.name}:${attachment.size}:${attachment.lastModified}`;
    if (uniqueAttachmentKeys.has(fileKey)) {
      return { success: false, message: `Duplicate attachment detected: ${attachment.name}` };
    }
    uniqueAttachmentKeys.add(fileKey);
  }

  /* ---------------------------------------------------------------- */
  /*  3. Time-conflict detection (before touching the database)        */
  /* ---------------------------------------------------------------- */
  const slots: TimeSlot[] = parsed.subjects.map((s) => ({
    day: s.day,
    startTime: s.startTime,
    endTime: s.endTime,
    label: s.subject,
  }));
  const conflict = detectTimeConflicts(slots);
  if (conflict.hasConflict) {
    return { success: false, message: conflict.message! };
  }

  /* ---------------------------------------------------------------- */
  /*  4. Save files to disk (outside transaction — cleaned up on fail) */
  /* ---------------------------------------------------------------- */
  const savedPaths: string[] = [];
  let profilePicPath: string | null = null;
  const savedAttachments: Array<{
    originalName: string;
    filePath: string;
    mimeType: string;
  }> = [];

  try {
    if (profilePic && profilePic.size > 0) {
      profilePicPath = await saveUploadedFile(profilePic, "profiles");
      savedPaths.push(profilePicPath);
    }
    for (const attachment of attachments) {
      const filePath = await saveUploadedFile(attachment, "documents");
      savedPaths.push(filePath);
      savedAttachments.push({
        originalName: attachment.name,
        filePath,
        mimeType: attachment.type,
      });
    }
  } catch {
    await deleteUploadedFiles(savedPaths);
    return { success: false, message: "File upload failed. Please try again." };
  }

  /* ---------------------------------------------------------------- */
  /*  5. Transactional database write                                  */
  /* ---------------------------------------------------------------- */
  try {
    const result = await prisma.$transaction(async (tx) => {
      // 5a. Check email uniqueness inside the serializable txn
      const existingEmail = await tx.facultyProfile.findUnique({
        where: { email: parsed.email },
        select: { id: true },
      });
      if (existingEmail) {
        throw new Error("Email address is already registered.");
      }

      // 5b. Race-condition-proof sequential ID generation
      const lastFaculty = await tx.user.findFirst({
        where: { role: "FACULTY" },
        orderBy: { uniqueId: "desc" },
        select: { uniqueId: true },
      });
      let nextNum = 1;
      if (lastFaculty) {
        const parts = lastFaculty.uniqueId.split("-");
        nextNum = parseInt(parts[1], 10) + 1;
      }
      const uniqueId = `FA-${String(nextNum).padStart(3, "0")}`;

      // 5c. Hash password
      const passwordHash = await hash(parsed.password, 12);

      // 5d. Create User
      const user = await tx.user.create({
        data: {
          role: "FACULTY",
          uniqueId,
          passwordHash,
        },
      });

      // 5e. Create FacultyProfile
      const profile = await tx.facultyProfile.create({
        data: {
          userId: user.id,
          employeeNo: uniqueId,
          lastName: parsed.lastName,
          firstName: parsed.firstName,
          middleInitial: parsed.middleInitial || null,
          email: parsed.email,
          phone: parsed.phone,
          address: parsed.address,
          educationalAttainment: parsed.educationalAttainment,
          profilePicPath,
          bankAccountNo: parsed.bankAccountNo,
          bankName: parsed.bankName,
          accountName: parsed.accountName,
        },
      });

      if (savedAttachments.length > 0) {
        await tx.facultyDocument.createMany({
          data: savedAttachments.map((document) => ({
            facultyId: profile.id,
            originalName: document.originalName,
            filePath: document.filePath,
            mimeType: document.mimeType,
          })),
        });
      }

      // 5f. Create FacultySubjects
      await tx.facultySubject.createMany({
        data: parsed.subjects.map((s) => ({
          facultyId: profile.id,
          subject: s.subject,
          day: s.day,
          startTime: s.startTime,
          endTime: s.endTime,
          codeDescription: s.codeDescription,
          ratePerHour: s.ratePerHour,
        })),
      });

      return uniqueId;
    });

    return {
      success: true,
      message: `Faculty account created successfully! Your Employee ID is ${result}.`,
      uniqueId: result,
    };
  } catch (err: unknown) {
    // Transaction failed — clean up uploaded files
    await deleteUploadedFiles(savedPaths);

    const msg = err instanceof Error ? err.message : "Registration failed.";

    // Prisma unique-constraint errors
    if (msg.includes("Unique constraint")) {
      if (msg.includes("email")) {
        return { success: false, message: "Email address is already registered." };
      }
      return { success: false, message: "A duplicate record was detected. Please try again." };
    }

    return { success: false, message: msg };
  }
}
