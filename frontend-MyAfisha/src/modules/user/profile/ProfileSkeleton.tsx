import { Card, CardContent, CardHeader } from "@shared/ui/card";
import { cn } from "@shared/lib/utils";

const skeletonClass = "rounded bg-muted animate-pulse";

export const ProfileSkeleton = () => (
  <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
    <div className="flex flex-col gap-6 md:flex-row md:items-start">
      <Card className="w-full md:w-80 flex-shrink-0">
        <CardHeader className="flex flex-col items-center gap-4 pb-2">
          <div className={cn("h-24 w-24 rounded-full", skeletonClass)} />
          <div className={cn("h-6 w-40", skeletonClass)} />
          <div className={cn("h-4 w-32", skeletonClass)} />
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={cn("h-4 w-full", skeletonClass)} />
          ))}
        </CardContent>
      </Card>
      <div className="flex-1 space-y-6">
        <Card>
          <CardHeader>
            <div className={cn("h-6 w-48", skeletonClass)} />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex gap-4">
                <div className={cn("h-10 w-10 rounded", skeletonClass)} />
                <div className="flex-1 space-y-2">
                  <div className={cn("h-4 w-24", skeletonClass)} />
                  <div className={cn("h-4 w-full", skeletonClass)} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
);
