import { Skeleton } from "@/components/ui/skeleton";

export default function SettingsLoading() {
  return (
    <div className="animate-fade-in space-y-6">
      <Skeleton className="h-8 w-24" rounded="sm" />
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" rounded="lg" />
        <Skeleton className="h-40 w-full" rounded="lg" />
        <Skeleton className="h-32 w-full" rounded="lg" />
      </div>
    </div>
  );
}
