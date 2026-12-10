import Image from "next/image";

/**
 * Static, zero-WebGL placeholder for the interactive halftone globe.
 * Shown while the canvas chunk loads and as a fallback when WebGL
 * is unavailable.
 */
export function GlobePoster() {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center"
      aria-hidden="true"
    >
      <div className="absolute inset-[16%] rounded-full bg-[radial-gradient(circle_at_42%_34%,rgba(6,91,248,0.10),rgba(6,91,248,0.035)_52%,transparent_72%)]" />
      <Image
        src="/images/logo-intellex.png"
        alt=""
        width={320}
        height={320}
        className="relative h-auto w-[64%] max-w-[300px] animate-pulse object-contain opacity-80"
      />
    </div>
  );
}
