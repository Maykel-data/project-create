import { writeFile, mkdir, unlink } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";

/* ------------------------------------------------------------------ */
/*  MIME / size constraints                                            */
/* ------------------------------------------------------------------ */

const IMAGE_TYPES = ["image/jpeg", "image/png"];
const PDF_TYPES = ["application/pdf"];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB

type FileConstraint = { allowedMimes: string[]; maxBytes: number; label: string };

export const PROFILE_PIC_CONSTRAINT: FileConstraint = {
  allowedMimes: IMAGE_TYPES,
  maxBytes: MAX_IMAGE_BYTES,
  label: "Profile picture",
};

export const TOR_CONSTRAINT: FileConstraint = {
  allowedMimes: PDF_TYPES,
  maxBytes: MAX_PDF_BYTES,
  label: "Transcript of Records",
};

export const DIPLOMA_CONSTRAINT: FileConstraint = {
  allowedMimes: PDF_TYPES,
  maxBytes: MAX_PDF_BYTES,
  label: "Diploma",
};

export const ATTACHMENT_CONSTRAINT: FileConstraint = {
  allowedMimes: PDF_TYPES,
  maxBytes: MAX_PDF_BYTES,
  label: "Attachment",
};

/* ------------------------------------------------------------------ */
/*  Validate a single File against a constraint                        */
/* ------------------------------------------------------------------ */

export function validateFile(file: File, constraint: FileConstraint): string | null {
  if (!constraint.allowedMimes.includes(file.type)) {
    const allowed = constraint.allowedMimes.map((m) => m.split("/")[1].toUpperCase()).join(", ");
    return `${constraint.label} must be ${allowed}`;
  }
  if (file.size > constraint.maxBytes) {
    const maxMB = constraint.maxBytes / (1024 * 1024);
    return `${constraint.label} must be under ${maxMB} MB`;
  }
  return null;
}

/* ------------------------------------------------------------------ */
/*  Save a validated file to disk — returns the public URL path        */
/* ------------------------------------------------------------------ */

export async function saveUploadedFile(
  file: File,
  subDir: string
): Promise<string> {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
  const filename = `${randomUUID()}.${ext}`;
  const dir = join(process.cwd(), "public", "uploads", subDir);

  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, filename), buffer);

  return `/uploads/${subDir}/${filename}`;
}

/* ------------------------------------------------------------------ */
/*  Cleanup helper — called on transaction rollback                    */
/* ------------------------------------------------------------------ */

export async function deleteUploadedFiles(paths: string[]): Promise<void> {
  for (const p of paths) {
    try {
      await unlink(join(process.cwd(), "public", p));
    } catch {
      // best-effort cleanup — file may not have been written yet
    }
  }
}
