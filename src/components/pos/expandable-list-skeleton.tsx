import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface SkeletonProps {
  rows?: number;
  columnsCount?: number;
}

export function GenericListSkeleton({
  rows = 5,
  columnsCount = 4,
}: SkeletonProps) {
  return (
    <div className="border bg-card rounded-md overflow-hidden">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="border-b last:border-0">
          <div
            className={cn(
              "flex flex-col gap-4 p-4",
              "lg:grid lg:grid-cols-[minmax(200px,2fr)_repeat(4,minmax(100px,1fr))_max-content_40px] lg:items-center lg:gap-4 lg:p-2",
            )}
          >
            <div className="flex h-10 md:h-12 items-center gap-3 min-w-0 w-full">
              <Skeleton className="h-4 w-4 rounded-full shrink-0" />
              <Skeleton className="w-10 h-10 rounded-md shrink-0" />
              <div className="flex flex-col gap-2 w-full max-w-37.5">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-2 w-3/4" />
              </div>
            </div>

            {Array.from({ length: columnsCount }).map((_, colIdx) => (
              <div key={colIdx} className="hidden lg:flex flex-col gap-2">
                <Skeleton className="h-2 w-12" />
                <Skeleton className="h-3 w-16" />
              </div>
            ))}

            <div className="hidden lg:flex px-2">
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>

            <div className="hidden lg:flex justify-self-end">
              <Skeleton className="h-8 w-8 rounded-md" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
