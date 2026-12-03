export default function ProductDetailLoading() {
  return (
    <div className="animate-pulse">
      <div className="skeleton h-3 w-80 rounded" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="skeleton aspect-square rounded-xl" />
        <div className="space-y-4">
          <div className="skeleton h-3 w-24 rounded" />
          <div className="skeleton h-10 w-4/5 rounded-lg" />
          <div className="skeleton h-4 w-48 rounded" />
          <div className="skeleton mt-8 h-64 rounded-xl" />
        </div>
      </div>
      <div className="surface-card mt-12 h-48" />
    </div>
  );
}
