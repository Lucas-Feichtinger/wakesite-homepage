import type { HTMLAttributes } from "react";
import { cn } from "../../utils/cn";

/** Props for {@link Skeleton}. Size it with Tailwind classes (`h-4 w-32`). */
export type SkeletonProps = HTMLAttributes<HTMLDivElement>;

/**
 * Loading placeholder block. Pulses unless the user prefers reduced motion.
 * Hidden from assistive tech; mark the loading region with `aria-busy` instead.
 */
export function Skeleton({ className, ...props }: SkeletonProps) {
   return (
      <div
         aria-hidden="true"
         className={cn("animate-pulse rounded-none bg-muted motion-reduce:animate-none", className)}
         {...props}
      />
   );
}
