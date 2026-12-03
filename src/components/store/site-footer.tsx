import Link from "next/link";
import { Mail, MapPin, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/ui/logo";

const links = [
  { label: "Products", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "Orders", href: "/orders" },
  { label: "Wishlist", href: "/wishlist" },
  { label: "Cart", href: "/cart" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Terms", href: "/terms" },
  { label: "Admin", href: "/admin" },
];

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-[1320px] px-4 pb-8 pt-12 md:px-8">
      <div className="border-t border-line pt-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <Logo />
            <span className="hidden h-6 w-px bg-line-strong sm:block" />
            <p className="max-w-xs text-xs leading-5 text-muted">
              Curated essentials, transparent order workflows, and cash-on-delivery checkout across India.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2">
            {links.map((link) => (
              <Link key={link.label} href={link.href} className="text-xs font-semibold text-muted transition hover:text-brand">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-line pt-4 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} NextCart. Curated commerce storefront.</p>
          <div className="flex flex-wrap items-center gap-5">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck size={13} className="text-brand" /> Cash on delivery</span>
            <span className="inline-flex items-center gap-1.5"><MapPin size={13} className="text-brand" /> PAN India</span>
            <span className="inline-flex items-center gap-1.5"><Mail size={13} /> support@nextcart.dev</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
