import { Skeleton, SkeletonCardRow, SkeletonTableRow } from "@/components/ui/skeleton";

export default function InvitationsLoading() {
  return (
    <div className="animate-fade-in">
      <div className="mb-5 flex flex-col gap-3 sm:mb-7 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Skeleton className="h-7 w-28" rounded="sm" />
          <Skeleton className="mt-2 h-4 w-64" rounded="sm" />
        </div>
        <Skeleton className="h-10 w-full sm:w-36" rounded="lg" />
      </div>
      <div className="mb-4 grid grid-cols-1 gap-4 sm:mb-6 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full" rounded="lg" />
        ))}
      </div>
      <div className="mb-4 flex gap-2 sm:mb-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-16" rounded="sm" />
        ))}
      </div>
      <div className="mb-4 sm:mb-5">
        <Skeleton className="h-10 w-full max-w-sm" rounded="lg" />
      </div>
      <div className="hidden md:block">
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-neutral-800">
                <th className="px-5 py-3 text-xs font-medium text-gray-400">Email</th>
                <th className="px-5 py-3 text-xs font-medium text-gray-400">Role</th>
                <th className="px-5 py-3 text-xs font-medium text-gray-400">Sent</th>
                <th className="px-5 py-3 text-xs font-medium text-gray-400">Status</th>
                <th className="w-12 px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 5 }).map((_, i) => (
                <SkeletonTableRow key={i} cols={5} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="space-y-2 md:hidden">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonCardRow key={i} />
        ))}
      </div>
    </div>
  );
}
