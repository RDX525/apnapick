import { LoadingState } from "@/components/states/loading-state";
import { Skeleton } from "@/components/ui/skeleton";

export default function SearchLoading() {
  return (
    <main className="mx-auto w-full max-w-[84rem] flex-1 space-y-6 px-4 py-8 sm:px-6">
      <Skeleton className="h-14 w-full rounded-xl" />
      <Skeleton className="h-8 w-1/2" />
      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)_minmax(300px,34%)] lg:gap-7">
        <LoadingState rows={4} className="hidden lg:block" />
        <div className="space-y-4">
          <LoadingState rows={3} />
          <LoadingState rows={3} />
        </div>
        <Skeleton className="hidden aspect-[4/5] rounded-2xl lg:block" />
      </div>
    </main>
  );
}
