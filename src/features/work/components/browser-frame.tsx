import Image from "next/image";
import { cn } from "@/lib/cn";
import type { Surface } from "@/components/ui/surface";

interface BrowserFrameProps {
  src: string;
  alt: string;
  domain: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
  surface?: Surface;
}

/** Product screenshot in a restrained browser chrome. */
export function BrowserFrame({
  src,
  alt,
  domain,
  priority = false,
  sizes = "(min-width: 1024px) 66vw, 100vw",
  className,
  surface = "light",
}: BrowserFrameProps) {
  const dark = surface === "dark";
  return (
    <figure
      className={cn(
        "overflow-hidden rounded-md border",
        dark ? "border-[var(--line-dark)] bg-ink-2" : "border-[var(--line-light)] bg-paper-2",
        className,
      )}
    >
      <div
        className={cn(
          "flex h-8 items-center gap-3 border-b px-3",
          dark ? "border-[var(--line-dark)]" : "border-[var(--line-light)]",
        )}
      >
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="h-2 w-2 rounded-full bg-current opacity-20" />
          <span className="h-2 w-2 rounded-full bg-current opacity-20" />
          <span className="h-2 w-2 rounded-full bg-current opacity-20" />
        </span>
        <span className="font-mono text-[0.6875rem] opacity-55">{domain}</span>
      </div>
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover object-top"
        />
      </div>
    </figure>
  );
}
