import type { ReactNode } from "react";
import Image from "next/image";
import { cn } from "@/lib/cn";
import type { Surface } from "@/components/ui/surface";

interface BrowserWindowProps {
  domain: string;
  children: ReactNode;
  className?: string;
  surface?: Surface;
}

/** Restrained browser chrome around any 16:10 content. */
export function BrowserWindow({
  domain,
  children,
  className,
  surface = "light",
}: BrowserWindowProps) {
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
        <span className="font-mono text-[0.6875rem] opacity-70">{domain}</span>
      </div>
      <div className="relative aspect-[16/10] overflow-hidden">{children}</div>
    </figure>
  );
}

interface BrowserFrameProps extends Omit<BrowserWindowProps, "children"> {
  src: string;
  alt: string;
  priority?: boolean;
  sizes?: string;
}

/** Product screenshot (top-cropped) in a browser window. */
export function BrowserFrame({
  src,
  alt,
  priority = false,
  sizes = "(min-width: 1024px) 66vw, 100vw",
  ...window
}: BrowserFrameProps) {
  return (
    <BrowserWindow {...window}>
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        className="object-cover object-top"
      />
    </BrowserWindow>
  );
}
