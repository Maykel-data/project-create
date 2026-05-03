import { z } from "zod";

const gradeLevels = [
  "G1","G2","G3","G4","G5","G6","G7","G8","G9","G10","G11","G12",
] as const;

/* ------------------------------------------------------------------ */
/*  Student Step 1 — Personal Info + Grade Level                       */
/* ------------------------------------------------------------------ */

export const studentStep1Schema = z
  .object({
    lastName: z.string().min(1, "Last name is required"),
    firstName: z.string().min(1, "First name is required"),
    middleInitial: z.string().max(2).optional().or(z.literal("")),
    gradeLevel: z.enum(gradeLevels, {
      message: "Grade level is required",
    }),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type StudentStep1Data = z.infer<typeof studentStep1Schema>;

/* ------------------------------------------------------------------ */
/*  Student Step 2 — Subjects Taken                                    */
/* ------------------------------------------------------------------ */

export const studentSubjectSchema = z
  .object({
    subjectCode: z.string().min(1, "Subject code is required"),
    description: z.string().min(1, "Description is required"),
    startTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format"),
    endTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format"),
  })
  .refine((d) => d.startTime < d.endTime, {
    message: "Start time must be before end time",
    path: ["endTime"],
  });

export const studentStep2Schema = z.object({
  subjects: z
    .array(studentSubjectSchema)
    .min(1, "At least one subject is required"),
});

export type StudentSubjectRow = z.infer<typeof studentSubjectSchema>;
export type StudentStep2Data = z.infer<typeof studentStep2Schema>;

/* ------------------------------------------------------------------ */
/*  Combined payload (text fields only)                                */
/* ------------------------------------------------------------------ */

export const studentPayloadSchema = z.object({
  lastName: z.string().min(1),
  firstName: z.string().min(1),
  middleInitial: z.string().max(2).optional().or(z.literal("")),
  gradeLevel: z.enum(gradeLevels),
  password: z.string().min(8),
  subjects: z
    .array(
      z
        .object({
          subjectCode: z.string().min(1),
          description: z.string().min(1),
          startTime: z.string().regex(/^\d{2}:\d{2}$/),
          endTime: z.string().regex(/^\d{2}:\d{2}$/),
        })
        .refine((d) => d.startTime < d.endTime, {
          message: "Start time must be before end time",
          path: ["endTime"],
        })
    )
    .min(1),
});

export type StudentPayload = z.infer<typeof studentPayloadSchema>;
