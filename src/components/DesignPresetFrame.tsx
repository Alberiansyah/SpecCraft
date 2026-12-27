import type { CSSProperties, ReactNode } from "react";

export const SERIF = "var(--font-serif), Georgia, serif";
export const SANS = "var(--font-sans), ui-sans-serif, system-ui, sans-serif";
export const MONO = "var(--font-mono), ui-monospace, Consolas, monospace";

export function Frame({
  bg,
  children,
  style,
}: {
  bg: string;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div
      aria-hidden
      className="relative w-full h-[124px] overflow-hidden select-none pointer-events-none"
      style={{ background: bg, fontFamily: SANS, ...style }}
    >
      {children}
    </div>
  );
}
