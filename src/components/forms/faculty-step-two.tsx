"use client";

import { useForm, useFieldArray, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { facultyStep2Schema, type FacultyStep2Data, type FacultySubjectRow } from "@/lib/validations/faculty";
import { detectTimeConflicts } from "@/lib/time-conflict";
import { Plus, Trash2, Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface Props {
  onComplete: (subjects: FacultySubjectRow[]) => void;
  onBack: () => void;
  isPending: boolean;
}

const emptyRow: FacultySubjectRow = {
  subject: "",
  day: "",
  startTime: "",
  endTime: "",
  codeDescription: "",
  ratePerHour: 0,
};

export default function FacultyStepTwo({ onComplete, onBack, isPending }: Props) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<FacultyStep2Data>({
    resolver: zodResolver(facultyStep2Schema) as unknown as Resolver<FacultyStep2Data>,
    defaultValues: { subjects: [{ ...emptyRow }] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "subjects" });

  const handleDayChange = (idx: number) => (value: string | null) => {
    if (value) {
      setValue(`subjects.${idx}.day`, value, { shouldValidate: true });
    }
  };

  const onSubmit = (data: FacultyStep2Data) => {
    // Client-side time-conflict check before hitting the server
    const conflict = detectTimeConflicts(
      data.subjects.map((s) => ({
        day: s.day,
        startTime: s.startTime,
        endTime: s.endTime,
        label: s.subject,
      }))
    );
    if (conflict.hasConflict) {
      toast.error(conflict.message!);
      return;
    }
    onComplete(data.subjects);
  };

  const errorClass = "mt-1 text-xs text-red-600";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="rounded-xl border border-neutral-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-neutral-900">Subjects Handled</h3>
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
                  <Label>Subject *</Label>
                  <Input {...register(`subjects.${idx}.subject`)} className="mt-1" />
                  {errors.subjects?.[idx]?.subject && (
                    <p className={errorClass}>{errors.subjects[idx].subject.message}</p>
                  )}
                </div>
                <div>
                  <Label>Day *</Label>
                  <Select onValueChange={handleDayChange(idx)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select day" />
                    </SelectTrigger>
                    <SelectContent>
                      {DAYS.map((d) => (
                        <SelectItem key={d} value={d}>
                          {d}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.subjects?.[idx]?.day && (
                    <p className={errorClass}>{errors.subjects[idx].day.message}</p>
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

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <Label>Code / Description *</Label>
                  <Input {...register(`subjects.${idx}.codeDescription`)} className="mt-1" />
                  {errors.subjects?.[idx]?.codeDescription && (
                    <p className={errorClass}>{errors.subjects[idx].codeDescription.message}</p>
                  )}
                </div>
                <div>
                  <Label>Rate per Hour (₱) *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    {...register(`subjects.${idx}.ratePerHour`, { valueAsNumber: true })}
                    className="mt-1"
                  />
                  {errors.subjects?.[idx]?.ratePerHour && (
                    <p className={errorClass}>{errors.subjects[idx].ratePerHour.message}</p>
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
        <Button type="submit" size="lg" disabled={isPending} id="faculty-submit-btn">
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
