"use client";

import { motion } from "framer-motion";
import { MouseEvent, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type HolographicWallProps = {
  intensity?: number;
  radius?: number;
  /** Full-bleed backdrop (fills its parent) instead of the default card. */
  fill?: boolean;
  /** "r, g, b" for the near-cursor glow. Defaults to gold, as shipped. */
  glowRgb?: string;
  /** "r, g, b" for the resting glyphs. */
  baseRgb?: string;
  /** Resting glyph opacity. */
  baseOpacity?: number;
  className?: string;
};

// Pharaonic hieroglyphic symbols
const HIEROGLYPHS = [
  "𓄿",
  "𓇋",
  "𓅱",
  "𓃀",
  "𓊪",
  "𓆑",
  "𓅓",
  "𓈖",
  "𓂋",
  "𓉔",
  "𓎛",
  "𓐍",
  "𓄡",
  "𓋴",
  "𓈙",
  "𓈎",
  "𓎡",
  "𓎼",
  "𓏏",
  "𓂧",
];

export function HolographicWall({
  intensity = 0.8,
  radius = 200,
  fill = false,
  glowRgb = "255, 215, 0",
  baseRgb = "200, 200, 200",
  baseOpacity = 0.15,
  className,
}: HolographicWallProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [letters, setLetters] = useState<
    Array<{ char: string; x: number; y: number }>
  >([]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Spread the grid across the element's actual size (the source used a fixed
    // 400px tall card; measuring keeps it correct as a full-bleed hero too).
    const build = () => {
      const gridSize = 20;
      const w = el.clientWidth || window.innerWidth;
      const h = el.clientHeight || 400;
      const spacingX = w / gridSize;
      const spacingY = h / gridSize;
      const next: Array<{ char: string; x: number; y: number }> = [];
      for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
          next.push({
            char: HIEROGLYPHS[Math.floor(Math.random() * HIEROGLYPHS.length)],
            x: i * spacingX,
            y: j * spacingY,
          });
        }
      }
      setLetters(next);
    };

    build();
    const ro = new ResizeObserver(build);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePosition({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePosition(null);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "relative overflow-hidden",
        fill
          ? "h-full w-full"
          : "h-96 w-full rounded-2xl border border-border bg-black",
        className,
      )}
    >
      {/* Pharaonic hieroglyphs on the wall */}
      <div className="absolute inset-0">
        {letters.map((letter, index) => {
          const distance = mousePosition
            ? Math.sqrt(
                Math.pow(letter.x - mousePosition.x, 2) +
                  Math.pow(letter.y - mousePosition.y, 2)
              )
            : Infinity;

          const letterIntensity =
            mousePosition && distance < radius
              ? Math.max(0, 1 - distance / radius) * intensity
              : 0;

          return (
            <motion.div
              key={index}
              initial={{ opacity: baseOpacity }}
              animate={{
                opacity:
                  mousePosition && distance < radius
                    ? baseOpacity + letterIntensity
                    : baseOpacity,
                scale: mousePosition && distance < radius ? 1.3 : 1,
                color:
                  mousePosition && distance < radius
                    ? `rgba(${glowRgb}, ${0.3 + letterIntensity})`
                    : `rgba(${baseRgb}, ${baseOpacity})`,
              }}
              transition={{
                type: "spring",
                stiffness: 500,
                damping: 30,
              }}
              className="absolute text-sm pointer-events-none select-none"
              style={{
                left: letter.x,
                top: letter.y,
                textShadow:
                  mousePosition && distance < radius
                    ? `0 0 ${letterIntensity * 25}px rgba(${glowRgb}, ${letterIntensity})`
                    : "none",
              }}
            >
              {letter.char}
            </motion.div>
          );
        })}
      </div>

      {/* Cursor light reflection - only around cursor */}
      {mousePosition && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: intensity }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="absolute inset-0 pointer-events-none"
        >
          {/* Additional halo effect for extra glow */}
          <div
            className="absolute"
            style={{
              left: mousePosition.x,
              top: mousePosition.y,
              width: `${radius * 2}px`,
              height: `${radius * 2}px`,
              transform: "translate(-50%, -50%)",
              background: `radial-gradient(circle, rgba(${glowRgb}, 0.6) 0%, rgba(${glowRgb}, 0.3) 30%, transparent 70%)`,
              filter: "blur(40px)",
            }}
          />
        </motion.div>
      )}
    </div>
  );
}

export default HolographicWall;
