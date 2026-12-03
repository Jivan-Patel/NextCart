import { SiteHeader } from "@/components/store/site-header";
import { SiteFooter } from "@/components/store/site-footer";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="ambient-store-bg min-h-screen">
      <SiteHeader />
      <div className="flex min-h-screen flex-col lg:pl-[16.5rem]">
        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
