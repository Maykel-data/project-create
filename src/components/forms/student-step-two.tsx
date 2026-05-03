"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  studentStep2Schema,
  type StudentStep2Data,
  type StudentSubjectRow,
} from "@/lib/validations/student";
import { Plus, Trash2, Loader2, ArrowLeft } from "lucide-react";

interface Props {
  onComplete: (subjects: StudentSubjectRow[]) => void;
  onBack: () => void;
  isPending: boolean;
}

const emptyRow: StudentSubjectRow = {
  subjectCode: "",
  description: "",
  startTime: "",
  endTime: "",
};

export default function StudentStepTwo({ onComplete, onBack, isPending }: Props) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<StudentStep2Data>({
    resolver: zodResolver(studentStep2Schema),
    defaultValues: { subjects: [{ ...emptyRow }] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "subjects" });

  const onSubmit = (data: StudentStep2Data) => {
    onComplete(data.subjects);
  };

  const errorClass = "mt-1 text-xs text-red-600";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="rounded-xl border border-neutral-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-neutral-900">Subjects Taken</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ ...emptyRow })}
            className="gap-1"
          >
            <Plus className="h-4 w-4" /> Add Subject
          </Button>
        </div>

        <div className="space-y-6">
          {fields.map((field, idx) => (
            <div
              key={field.id}
              className="relative rounded-lg border border-neutral-100 bg-neutral-50 p-4"
            >
              {fields.length > 1 && (
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  className="absolute right-3 top-3 text-neutral-400 hover:text-red-600 transition"
                  title="Remove subject"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label>Subject Code *</Label>
                  <Input {...register(`subjects.${idx}.subjectCode`)} className="mt-1" />
                  {errors.subjects?.[idx]?.subjectCode && (
                    <p className={errorClass}>{errors.subjects[idx].subjectCode.message}</p>
                  )}
                </div>
                <div>
                  <Label>Description *</Label>
                  <Input {...register(`subjects.${idx}.description`)} className="mt-1" />
                  {errors.subjects?.[idx]?.description && (
                    <p className={errorClass}>{errors.subjects[idx].description.message}</p>
                  )}
                </div>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <Label>Start Time *</Label>
                  <Input type="time" {...register(`subjects.${idx}.startTime`)} className="mt-1" />
                  {errors.subjects?.[idx]?.startTime && (
                    <p className={errorClass}>{errors.subjects[idx].startTime.message}</p>
                  )}
                </div>
                <div>
                  <Label>End Time *</Label>
                  <Input type="time" {...register(`subjects.${idx}.endTime`)} className="mt-1" />
                  {errors.subjects?.[idx]?.endTime && (
                    <p className={errorClass}>{errors.subjects[idx].endTime.message}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {errors.subjects?.root && (
          <p className="mt-2 text-sm text-red-600">{errors.subjects.root.message}</p>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button type="button" variant="outline" size="lg" onClick={onBack} className="gap-1">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Button type="submit" size="lg" disabled={isPending} id="student-submit-btn">
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting…
            </>
          ) : (
            "Create Account"
          )}
        </Button>
      </div>
    </form>
  );
}
