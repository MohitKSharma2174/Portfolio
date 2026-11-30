"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import { motion } from "framer-motion";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  highlighted?: boolean;
}

export function SpotlightCard({
  children,
  className = "",
  highlighted = false,
}: SpotlightCardProps) {
  const [coords, setCoords] = useState({ x: 0, y: 0, active: false });

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setCoords({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setCoords((prev) => (prev.active ? { ...prev, active: false } : prev));
  };

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden rounded-xl transition-[border-color,box-shadow] duration-200 ${
        highlighted
          ? "ring-1 ring-amber-400/60 shadow-[0_0_26px_rgba(245,158,11,0.14)]"
          : ""
      } ${className}`}
    >
      {/* Pointer-tracking amber radial spotlight */}
      <div
        aria-hidden="true"
        style={{
          opacity: coords.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${coords.x}px ${coords.y}px, rgba(245, 158, 11, 0.08), transparent 70%)`,
        }}
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
      />
      <div className="relative z-20">{children}</div>
    </motion.div>
  );
}
