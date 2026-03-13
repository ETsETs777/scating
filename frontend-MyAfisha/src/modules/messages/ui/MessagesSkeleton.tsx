import { cn } from "@shared/lib/utils";

const skeletonClass = "rounded bg-muted animate-pulse";

export const MessagesSkeleton = () => (
  <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
    <div className={cn("mb-2 h-4 w-24", skeletonClass)} />
    <div className={cn("mb-6 h-8 w-40", skeletonClass)} />

    <div className="flex gap-4 rounded-xl border bg-card">
      <div className="w-72 flex-shrink-0 border-r p-3">
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 rounded-lg p-3">
              <div className={cn("h-10 w-10 rounded-full", skeletonClass)} />
              <div className="flex-1 space-y-1">
                <div className={cn("h-4 w-24", skeletonClass)} />
                <div className={cn("h-3 w-16", skeletonClass)} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-4 flex items-center gap-3 border-b pb-4">
          <div className={cn("h-12 w-12 rounded-full", skeletonClass)} />
          <div className={cn("h-5 w-32", skeletonClass)} />
        </div>
        <div className="flex flex-1 flex-col gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "flex",
                i % 2 === 0 ? "justify-end" : "justify-start"
              )}
            >
              <div
                className={cn(
                  "max-w-[70%] rounded-lg p-3",
                  skeletonClass,
                  i % 2 === 0 ? "h-12 w-48" : "h-10 w-36"
                )}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);
