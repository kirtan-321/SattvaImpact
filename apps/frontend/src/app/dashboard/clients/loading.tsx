import { Skeleton, SkeletonCardRow, SkeletonTableRow } from "@/components/ui/skeleton";

export default function ClientsLoading() {
  return (
    <div className="animate-fade-in">
      <div className="mb-5 flex flex-col gap-3 sm:mb-7 sm:flex-row sm:items-start sm:justify-between">
        <Skeleton className="h-7 w-24" rounded="sm" />
        <Skeleton className="h-10 w-full sm:w-32" rounded="lg" />
      </div>
      <div className="mb-4 flex gap-2 sm:mb-5">
        <Skeleton className="h-10 w-28" rounded="sm" />
        <Skeleton className="h-10 w-24" rounded="sm" />
      </div>
      <div className="mb-4 sm:mb-5">
        <Skeleton className="h-10 w-full max-w-xs" rounded="lg" />
      </div>
      <div className="hidden md:block">
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-neutral-800">
                <th className="px-5 py-3 text-xs font-medium text-gray-400">Client</th>
                <th className="px-5 py-3 text-xs font-medium text-gray-400">Practitioner</th>
                <th className="px-5 py-3 text-xs font-medium text-gray-400">Type</th>
                <th className="px-5 py-3 text-xs font-medium text-gray-400">Last Session</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonTableRow key={i} cols={4} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="space-y-2 md:hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <SkeletonCardRow key={i} />
        ))}
      </div>
    </div>
  );
}
