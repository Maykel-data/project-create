import { BookOpen } from "lucide-react";

const subjects = [
  { name: "Mathematics", description: "Algebra, Geometry, Calculus and Statistics" },
  { name: "Science", description: "Physics, Chemistry, Biology and Earth Science" },
  { name: "English", description: "Literature, Grammar, Composition and Speech" },
  { name: "Filipino", description: "Panitikan, Gramatika at Komunikasyon" },
  { name: "Social Studies", description: "History, Geography, Economics and Civics" },
  { name: "Computer Science", description: "Programming, Web Development and IT" },
];

export default function SubjectsOffered() {
  return (
    <section className="border-t border-neutral-100 bg-neutral-50 py-20">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-center text-2xl font-bold tracking-tight text-neutral-900">
          Subjects Offered
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-neutral-500">
          Comprehensive curriculum designed for Grades 1 through 12.
        </p>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((s) => (
            <div
              key={s.name}
              className="rounded-xl border border-neutral-200 bg-white p-6 transition hover:shadow-md"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-100">
                <BookOpen className="h-5 w-5 text-neutral-700" />
              </div>
              <h3 className="font-semibold text-neutral-900">{s.name}</h3>
              <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                {s.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
