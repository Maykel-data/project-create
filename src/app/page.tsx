import Header from "@/components/home/header";
import HeroSection from "@/components/home/hero-section";
import SubjectsOffered from "@/components/home/subjects-offered";
import Testimonials from "@/components/home/testimonials";

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <HeroSection />
        <SubjectsOffered />
        <Testimonials />
      </main>
      <footer className="border-t border-neutral-200 bg-white py-8 text-center text-sm text-neutral-500">
        &copy; {new Date().getFullYear()} Inter Learn Hub. All rights reserved.
      </footer>
    </>
  );
}
