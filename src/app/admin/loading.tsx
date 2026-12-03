export default function AdminLoading() {
  return (
    <div className="space-y-8" aria-busy="true">
      <div className="animate-pulse border-b border-line pb-5">
        <div className="skeleton h-3 w-28 rounded" />
        <div className="skeleton mt-3 h-8 w-56 rounded-lg" />
        <div className="skeleton mt-3 h-4 w-80 max-w-full rounded" />
      </div>

      <div className="grid gap-6 border-b border-line pb-6 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="space-y-3 border-b border-line pb-4">
            <div className="skeleton h-3 w-24 rounded" />
            <div className="skeleton h-7 w-20 rounded" />
            <div className="skeleton h-3 w-32 rounded" />
          </div>
        ))}
      </div>

      <div className="animate-pulse overflow-hidden rounded-2xl border border-line">
        <div className="h-12 border-b border-line bg-surface-soft p-4">
          <div className="skeleton h-3 w-32 rounded" />
        </div>
        <div className="space-y-3 p-5">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="skeleton h-8 w-full rounded" />
          ))}
        </div>
      </div>
    </div>
  );
}
