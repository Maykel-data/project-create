import { Quote } from "lucide-react";

const testimonials = [
  {
    name: "Maria Santos",
    grade: "Grade 11",
    text: "Inter Learn Hub helped me stay on top of my studies with organised schedules and dedicated teachers. My grades improved significantly!",
  },
  {
    name: "Juan Dela Cruz",
    grade: "Grade 9",
    text: "The faculty here genuinely care about each student. The subjects are well-structured and the enrolment process was seamless.",
  },
  {
    name: "Ana Reyes",
    grade: "Grade 12",
    text: "I love how easy it is to manage my subjects and schedules. Inter Learn Hub made my senior year so much more organised.",
  },
];

export default function Testimonials() {
  return (
    <section className="border-t border-neutral-100 bg-white py-20">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-center text-2xl font-bold tracking-tight text-neutral-900">
          Student Testimonials
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-neutral-500">
          Hear from students who chose Inter Learn Hub for their education.
        </p>

        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="relative rounded-xl border border-neutral-200 bg-white p-6"
            >
              <Quote className="absolute right-4 top-4 h-6 w-6 text-neutral-100" />
              <p className="text-sm leading-relaxed text-neutral-600">
                &ldquo;{t.text}&rdquo;
              </p>
              <div className="mt-4 border-t border-neutral-100 pt-4">
                <p className="text-sm font-semibold text-neutral-900">{t.name}</p>
                <p className="text-xs text-neutral-500">{t.grade}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
