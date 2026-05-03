import { z } from "zod";

/* ------------------------------------------------------------------ */
/*  Faculty Step 1 — Personal Info, Files metadata, Bank Details       */
/* ------------------------------------------------------------------ */

export const facultyStep1Schema = z
  .object({
    lastName: z.string().min(1, "Last name is required"),
    firstName: z.string().min(1, "First name is required"),
    middleInitial: z.string().max(2).optional().or(z.literal("")),
    email: z.string().email("Invalid email address"),
    phone: z.string().min(7, "Phone number is too short"),
    address: z.string().min(1, "Address is required"),
    educationalAttainment: z.string().min(1, "Educational attainment is required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
    bankAccountNo: z.string().min(1, "Bank account number is required"),
    bankName: z.string().min(1, "Bank name is required"),
    accountName: z.string().min(1, "Account name is required"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type FacultyStep1Data = z.infer<typeof facultyStep1Schema>;

/* ------------------------------------------------------------------ */
/*  Faculty Step 2 — Subjects Handled                                  */
/* ------------------------------------------------------------------ */

export const facultySubjectSchema = z
  .object({
    subject: z.string().min(1, "Subject is required"),
    day: z.string().min(1, "Day is required"),
    startTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format"),
    endTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format"),
    codeDescription: z.string().min(1, "Code / Description is required"),
    ratePerHour: z.coerce.number().positive("Rate must be positive"),
  })
  .refine((d) => d.startTime < d.endTime, {
    message: "Start time must be before end time",
    path: ["endTime"],
  });

export const facultyStep2Schema = z.object({
  subjects: z
    .array(facultySubjectSchema)
    .min(1, "At least one subject is required"),
});

export type FacultySubjectRow = z.infer<typeof facultySubjectSchema>;
export type FacultyStep2Data = z.infer<typeof facultyStep2Schema>;

/* ------------------------------------------------------------------ */
/*  Combined payload (text fields only — files go in FormData)         */
/* ------------------------------------------------------------------ */

export const facultyPayloadSchema = z
  .object({
    lastName: z.string().min(1),
    firstName: z.string().min(1),
    middleInitial: z.string().max(2).optional().or(z.literal("")),
    email: z.string().email(),
    phone: z.string().min(7),
    address: z.string().min(1),
    educationalAttainment: z.string().min(1),
    password: z.string().min(8),
    bankAccountNo: z.string().min(1),
    bankName: z.string().min(1),
    accountName: z.string().min(1),
    subjects: z
      .array(
        z
          .object({
            subject: z.string().min(1),
            day: z.string().min(1),
            startTime: z.string().regex(/^\d{2}:\d{2}$/),
            endTime: z.string().regex(/^\d{2}:\d{2}$/),
            codeDescription: z.string().min(1),
            ratePerHour: z.coerce.number().positive(),
          })
          .refine((d) => d.startTime < d.endTime, {
            message: "Start time must be before end time",
            path: ["endTime"],
          })
      )
      .min(1),
  });

export type FacultyPayload = z.infer<typeof facultyPayloadSchema>;
