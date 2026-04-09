import { Skeleton } from "@/components/ui/skeleton";

export default function LoadingPage() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md">
      <div className="flex flex-col items-center space-y-8 w-full max-w-2xl px-6">
        {/* Animated Title */}
        <div className="flex flex-col items-center space-y-2">
            <h2 className="text-3xl font-black animate-pulse bg-gradient-to-r from-primary to-primary/40 bg-clip-text text-transparent">
                Quizzy AI is Thinking...
            </h2>
            <p className="text-muted-foreground font-medium animate-pulse delay-75">
                Generating your study materials
            </p>
        </div>

        {/* Mock Skeleton Layout */}
        <div className="w-full space-y-6">
          <Skeleton className="h-40 w-full rounded-[2rem]" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-20 w-full rounded-2xl" />
            <Skeleton className="h-20 w-full rounded-2xl" />
            <Skeleton className="h-20 w-full rounded-2xl" />
            <Skeleton className="h-20 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
