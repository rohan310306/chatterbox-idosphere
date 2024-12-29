import { Skeleton } from "@/components/ui/skeleton";

export const LoadingSkeleton = () => {
  return (
    <div className="min-h-screen bg-gradient-snow p-4">
      <div className="max-w-7xl mx-auto space-y-4">
        <Skeleton className="h-16 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-[calc(100vh-8rem)]" />
          <Skeleton className="h-[calc(100vh-8rem)] md:col-span-2" />
        </div>
      </div>
    </div>
  );
};