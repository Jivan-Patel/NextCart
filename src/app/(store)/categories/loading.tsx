export default function CategoriesLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="skeleton h-4 w-24 rounded" />
      <div className="skeleton h-10 w-72 rounded-lg" />
      <div className="divide-y divide-line border-y border-line">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex items-center gap-4 py-4">
            <div className="skeleton h-14 w-20 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-5 w-40 rounded" />
              <div className="skeleton h-3 w-56 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
