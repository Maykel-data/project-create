"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { GraduationCap, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Header() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-neutral-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-semibold text-lg tracking-tight text-neutral-900">
          <GraduationCap className="h-6 w-6" />
          Inter Learn Hub
        </Link>

        {/* Right nav */}
        <nav className="flex items-center gap-3">
          <Link href="/register/student">
            <Button variant="default" size="sm" id="enroll-now-btn">
              Enroll Now
            </Button>
          </Link>

          {/* Login dropdown */}
          <div ref={ref} className="relative">
            <Button
              variant="outline"
              size="sm"
              id="login-dropdown-btn"
              onClick={() => setOpen((p) => !p)}
              className="flex items-center gap-1"
            >
              Login
              <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
            </Button>

            {open && (
              <div className="absolute right-0 mt-2 w-44 rounded-md border border-neutral-200 bg-white py-1 shadow-lg">
                <Link
                  href="/login/student"
                  className="block px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                  onClick={() => setOpen(false)}
                >
                  Student Login
                </Link>
                <Link
                  href="/login/faculty"
                  className="block px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                  onClick={() => setOpen(false)}
                >
                  Faculty Login
                </Link>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
