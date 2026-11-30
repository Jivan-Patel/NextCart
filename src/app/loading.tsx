export default function Loading() {
  return (
    <div className="mx-auto max-w-[1320px] animate-pulse px-4 py-12 md:px-8">
      <div className="skeleton h-4 w-32 rounded" />
      <div className="skeleton mt-4 h-12 w-2/3 rounded-lg" />
      <div className="skeleton mt-4 h-4 w-1/2 rounded" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="space-y-3">
            <div className="skeleton aspect-[4/4.2] rounded-2xl" />
            <div className="skeleton h-4 w-3/4 rounded" />
            <div className="skeleton h-3 w-1/2 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
