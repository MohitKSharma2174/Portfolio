export function SectionDivider() {
  return (
    <div aria-hidden="true" className="relative w-full h-[22px]">
      {/* Subtle outer hairline extensions on desktop */}
      <div className="hidden md:block pointer-events-none absolute top-0 right-full w-10 h-px bg-gradient-to-l from-white/[0.12] to-transparent" />
      <div className="hidden md:block pointer-events-none absolute bottom-0 right-full w-10 h-px bg-gradient-to-l from-white/[0.12] to-transparent" />
      <div className="hidden md:block pointer-events-none absolute top-0 left-full w-10 h-px bg-gradient-to-r from-white/[0.12] to-transparent" />
      <div className="hidden md:block pointer-events-none absolute bottom-0 left-full w-10 h-px bg-gradient-to-r from-white/[0.12] to-transparent" />

      {/* 22px crisp 45-degree hatched divider band */}
      <div className="w-full h-full border-y border-white/[0.08] blueprint-hatch" />
    </div>
  );
}
