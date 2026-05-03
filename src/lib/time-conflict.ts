/**
 * Schedule overlap detection for faculty subjects.
 *
 * Rule: IF (new_start < existing_end AND new_end > existing_start) → conflict
 *
 * Operates purely on an in-memory array so it can be used
 * both client-side (preview) and server-side (enforcement).
 */

export interface TimeSlot {
  day: string;
  startTime: string; // HH:MM
  endTime: string;   // HH:MM
  label?: string;    // human-friendly identifier for error messages
}

export interface ConflictResult {
  hasConflict: boolean;
  message: string | null;
}

/**
 * Detects the first pair of overlapping time slots on the same day.
 * Returns early on the first conflict found for efficiency.
 */
export function detectTimeConflicts(slots: TimeSlot[]): ConflictResult {
  // Group by normalised day name
  const byDay = new Map<string, TimeSlot[]>();
  for (const slot of slots) {
    const key = slot.day.trim().toLowerCase();
    if (!byDay.has(key)) byDay.set(key, []);
    byDay.get(key)!.push(slot);
  }

  for (const [day, group] of byDay) {
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        const a = group[i];
        const b = group[j];

        if (a.startTime < b.endTime && a.endTime > b.startTime) {
          const labelA = a.label ?? `Subject ${i + 1}`;
          const labelB = b.label ?? `Subject ${j + 1}`;
          return {
            hasConflict: true,
            message: `Schedule conflict on ${day}: "${labelA}" (${a.startTime}–${a.endTime}) overlaps with "${labelB}" (${b.startTime}–${b.endTime})`,
          };
        }
      }
    }
  }

  return { hasConflict: false, message: null };
}
