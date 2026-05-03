import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-white py-24 sm:py-32">
      {/* subtle background grid */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#f5f5f5_1px,transparent_1px),linear-gradient(to_bottom,#f5f5f5_1px,transparent_1px)] bg-[size:4rem_4rem]" />

      <div className="relative mx-auto max-w-4xl px-4 text-center">
        <p className="mb-3 text-sm font-medium uppercase tracking-widest text-neutral-500">
          Welcome to
        </p>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-neutral-900">
          Inter Learn Hub
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-neutral-600">
          A modern learning management platform connecting students with expert
          faculty. Discover subjects tailored to every grade level and start
          your academic journey today.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/register/student">
            <Button size="lg" className="gap-2" id="hero-enroll-btn">
              Enroll Now
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/register/faculty">
            <Button variant="outline" size="lg" id="hero-faculty-btn">
              Register as Faculty
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
