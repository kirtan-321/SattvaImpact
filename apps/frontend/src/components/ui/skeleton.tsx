"use client";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Optional fixed height (e.g. "h-4", "h-10") */
  height?: string;
  /** Optional fixed width (e.g. "w-24", "w-full") */
  width?: string;
  /** Rounded corners: "none" | "sm" | "md" | "lg" | "full" */
  rounded?: "none" | "sm" | "md" | "lg" | "full";
}

const roundedClasses: Record<NonNullable<SkeletonProps["rounded"]>, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};

function cn(...classes: (string | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function Skeleton({
  className,
  height,
  width,
  rounded = "md",
  style,
  ...props
}: SkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={cn(
        "animate-skeleton bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-neutral-800 dark:via-neutral-700/80 dark:to-neutral-800 bg-[length:200%_100%]",
        height ?? "h-4",
        width ?? "w-full",
        roundedClasses[rounded],
        className
      )}
      style={style}
      {...props}
    />
  );
}

/** Skeleton for a table row (multiple cells). */
export function SkeletonTableRow({ cols = 4 }: { cols?: number }) {
  return (
    <tr className="border-b border-gray-50 dark:border-neutral-800/50">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-5 py-4">
          <Skeleton className="h-5" rounded="sm" />
        </td>
      ))}
    </tr>
  );
}

/** Skeleton for a card list item (avatar + lines). */
export function SkeletonCardRow() {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
      <Skeleton className="h-10 w-10 shrink-0" rounded="full" />
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-4 w-3/4" rounded="sm" />
        <Skeleton className="h-3 w-1/2" rounded="sm" />
      </div>
    </div>
  );
}

/** Skeleton for stat cards on dashboard. */
export function SkeletonStatCard() {
  return (
    <div className="rounded-xl border border-gray-100 p-5 dark:border-neutral-800">
      <div className="flex justify-end">
        <Skeleton className="h-5 w-5" rounded="sm" />
      </div>
      <Skeleton className="mt-3 h-8 w-16" rounded="sm" />
      <Skeleton className="mt-2 h-4 w-24" rounded="sm" />
    </div>
  );
}
