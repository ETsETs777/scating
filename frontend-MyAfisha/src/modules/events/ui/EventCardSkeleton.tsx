import { Card, CardContent, CardHeader } from "@shared/ui/card";
import { cn } from "@shared/lib/utils";

const skeletonClass = "rounded bg-muted animate-pulse";

export const EventCardSkeleton = ({ className }: { className?: string }) => (
  <Card className={cn("flex h-full flex-col overflow-hidden rounded-xl border-2", className)}>
    <div className="relative h-48 overflow-hidden">
      <div className={cn("absolute inset-0", skeletonClass)} />
    </div>
    <CardHeader className="space-y-2">
      <div className={cn("h-5 w-[75%]", skeletonClass)} />
    </CardHeader>
    <CardContent className="space-y-3">
      <div className="space-y-2">
        <div className={cn("h-4 w-full", skeletonClass)} />
        <div className={cn("h-4 w-2/3", skeletonClass)} />
      </div>
      <div className="flex gap-2 pt-2">
        <div className={cn("h-6 w-16 rounded-full", skeletonClass)} />
        <div className={cn("h-6 w-20 rounded-full", skeletonClass)} />
      </div>
    </CardContent>
  </Card>
);
