import type { ReactNode } from "react";
import { TopNav } from "./TopNav";
import { BlueprintGridBackground } from "./BlueprintGridBackground";

interface BlueprintShellProps {
  children: ReactNode;
}

export function BlueprintShell({ children }: BlueprintShellProps) {
  return (
    <div className="min-h-screen bg-[#08080A] text-[#F4F4F5] overflow-x-clip">
      <div className="max-w-[740px] mx-auto relative min-h-screen border-x border-white/[0.08]">
        <BlueprintGridBackground />

        {/* Vertical millimeter ruler tracks (desktop only) */}
        <div
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute top-0 bottom-0 right-full w-3 z-10 blueprint-ruler-left opacity-80"
        />
        <div
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute top-0 bottom-0 left-full w-3 z-10 blueprint-ruler-right opacity-80"
        />

        <TopNav />

        <main className="relative z-10">{children}</main>
      </div>
    </div>
  );
}
