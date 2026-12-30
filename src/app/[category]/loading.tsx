import { Skeleton } from "@/components/ui/skeleton";

export default function CategoryLoading() {
  return (
    <main className="mx-auto w-full max-w-[84rem] flex-1 px-4 py-6 sm:px-6">
      <Skeleton className="h-11 w-56" />
      <Skeleton className="mt-5 h-80 rounded-3xl sm:h-[26rem]" />
      <div className="mt-12 grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="aspect-[4/3] rounded-2xl" />
        ))}
      </div>
    </main>
  );
}
