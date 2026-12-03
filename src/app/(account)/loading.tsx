export default function AccountLoading() {
  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 py-8 md:px-6 md:py-10">
      <div className="flex flex-col gap-6 md:flex-row">
        <div className="order-2 min-w-0 flex-1 space-y-6 md:order-1" aria-busy="true">
          <div className="border-b border-line pb-6">
            <div className="skeleton h-3 w-24 rounded" />
            <div className="skeleton mt-4 h-8 w-1/2 rounded-lg" />
            <div className="skeleton mt-3 h-4 w-2/3 rounded" />
          </div>
          <div className="grid gap-4 border-b border-line pb-6 sm:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="space-y-2 py-2">
                <div className="skeleton h-3 w-20 rounded" />
                <div className="skeleton h-8 w-1/3 rounded" />
              </div>
            ))}
          </div>
          <div className="space-y-3">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="skeleton h-14 w-full rounded-xl" />
            ))}
          </div>
        </div>
        <div className="order-1 hidden h-72 w-64 shrink-0 rounded-2xl skeleton md:order-2 md:block" aria-hidden="true" />
      </div>
    </div>
  );
}
