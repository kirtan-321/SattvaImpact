import { Skeleton, SkeletonCardRow, SkeletonStatCard } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <Skeleton className="h-7 w-48" rounded="sm" />
        <Skeleton className="mt-2 h-4 w-72" rounded="sm" />
      </div>
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonStatCard key={i} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <Skeleton className="h-4 w-28" rounded="sm" />
            <Skeleton className="h-4 w-16" rounded="sm" />
          </div>
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonCardRow key={i} />
            ))}
          </div>
        </div>
        <div>
          <div className="mb-4 flex items-center justify-between">
            <Skeleton className="h-4 w-36" rounded="sm" />
            <Skeleton className="h-4 w-20" rounded="sm" />
          </div>
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonCardRow key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
