export default function GridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading dresses">
      <section className="flex flex-wrap items-baseline gap-4 px-6 pt-6 sm:px-16">
        <div className="h-7 w-36 animate-pulse rounded bg-plum/10" />
        <div className="h-4 w-32 animate-pulse rounded bg-plum/10" />
      </section>

      <section className="flex flex-wrap items-center gap-3 px-6 pt-4 sm:px-16">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-11 w-32 animate-pulse rounded-full bg-plum/10" />
        ))}
      </section>

      <section className="grid grid-cols-2 gap-6 px-6 py-8 sm:px-16 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="flex flex-col gap-3">
            <div className="aspect-[3/4] w-full animate-pulse rounded-lg bg-plum/10" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-plum/10" />
            <div className="h-4 w-1/3 animate-pulse rounded bg-plum/10" />
            <div className="h-11 w-full animate-pulse rounded-lg bg-plum/10" />
          </div>
        ))}
      </section>
    </div>
  );
}
