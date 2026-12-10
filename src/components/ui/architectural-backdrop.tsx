"use client";

import type { ReactNode } from "react";
import { Lightfall } from "@/components/ui/lightfall";
import { ParallaxLayer } from "@/components/ui/parallax";

export interface ArchitecturalBackdropProps {
  children: ReactNode;
}

/**
 * Shared architectural light canvas spanning the full landing page:
 * - Fixed subtle WebGL2 Lightfall streaks in lightMode + ambient cobalt diffusion
 * - Continuous max-w-6xl structural blueprint rails behind all sections
 * - Scroll-linked parallax ambient washes so lower sections feel deep, never flat
 */
export function ArchitecturalBackdrop({ children }: ArchitecturalBackdropProps) {
  return (
    <div className="relative bg-white">
      {/* Fixed ambient light layer behind the entire viewport */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {/* Subtle static studio sky gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 70% at 50% -10%, rgba(6, 91, 248, 0.055) 0%, rgba(219, 234, 254, 0.22) 32%, rgba(255, 255, 255, 0) 70%)",
          }}
        />

        {/* Lightfall WebGL2 streaks softly diffused onto the white canvas */}
        <div
          className="absolute inset-0"
          style={{
            maskImage:
              "radial-gradient(ellipse 96% 88% at 50% 24%, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.85) 48%, rgba(0,0,0,0.35) 100%)",
          }}
        >
          <Lightfall
            lightMode
            colors={["#065bf8", "#2563eb", "#60a5fa"]}
            backgroundColor="#dbeafe"
            speed={0.18}
            streakCount={2}
            streakWidth={0.8}
            streakLength={1}
            glow={0.72}
            density={0.5}
            twinkle={0.15}
            zoom={3.1}
            headGlow={0.3}
            depth={0.6}
            bloom={0.2}
            opacity={0.28}
            mouseInteraction
            mouseStrength={0.26}
            lens={0.28}
            holdToWarp={false}
            fade={0.34}
            dpr={1}
          />
        </div>

        {/* Hairline micro-grid faded softly across the canvas */}
        <div
          className="absolute inset-0 opacity-[0.38]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(17, 17, 17, 0.028) 1px, transparent 1px), linear-gradient(to bottom, rgba(17, 17, 17, 0.028) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
            maskImage:
              "radial-gradient(ellipse 95% 90% at 50% 45%, #000 35%, transparent 100%)",
          }}
        />
      </div>

      {/* Continuous architectural guide rails spanning all sections */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 mx-auto max-w-6xl border-x border-[#ededf0]"
      >
        <div className="absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 bg-[#f3f3f6] lg:block" />

        {/* Parallax ambient studio light zones along scroll depth */}
        <div className="relative h-full w-full overflow-hidden">
          <ParallaxLayer
            speedY={48}
            className="absolute -left-24 top-[28%] h-[420px] w-[420px]"
          >
            <div
              className="h-full w-full rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(6, 91, 248, 0.055) 0%, transparent 70%)",
              }}
            />
          </ParallaxLayer>

          <ParallaxLayer
            speedY={-52}
            className="absolute -right-24 top-[62%] h-[460px] w-[460px]"
          >
            <div
              className="h-full w-full rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(6, 91, 248, 0.05) 0%, transparent 70%)",
              }}
            />
          </ParallaxLayer>
        </div>
      </div>

      {/* Interactive foreground sections */}
      <div className="relative z-[1]">{children}</div>
    </div>
  );
}

/**
 * Architectural horizontal seam + precision registration crosshairs aligned to max-w-6xl rails.
 */
export function BlueprintSeam() {
  return (
    <div aria-hidden="true" className="relative border-t border-[#eaeaea]">
      <div className="pointer-events-none relative mx-auto max-w-6xl">
        <span className="absolute -left-[4.5px] -top-[5px] flex h-[9px] w-[9px] items-center justify-center text-[10px] leading-none font-light text-[#a1a1aa]">
          +
        </span>
        <span className="absolute -right-[4.5px] -top-[5px] flex h-[9px] w-[9px] items-center justify-center text-[10px] leading-none font-light text-[#a1a1aa]">
          +
        </span>
      </div>
    </div>
  );
}
