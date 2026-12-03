import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, PackageCheck, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About us",
  description: "Learn how NextCart curates dependable products and a calmer shopping experience.",
};

const values = [
  {
    title: "Clarity first",
    description: "Straightforward pricing, useful product details and honest stock information on every page.",
    icon: Compass,
  },
  {
    title: "Selected with care",
    description: "We favour products that earn their place through quality, utility and dependable design.",
    icon: Sparkles,
  },
  {
    title: "Reliable delivery",
    description: "Track your order from placement to doorstep with clear status updates along the way.",
    icon: Truck,
  },
  {
    title: "Buyer-first support",
    description: "Reviews are reserved for verified buyers so the feedback you read carries real context.",
    icon: ShieldCheck,
  },
];

const milestones = [
  { step: "01", title: "Curate", text: "We shortlist products across high-use categories." },
  { step: "02", title: "Verify", text: "Details, variants and pricing are checked before publishing." },
  { step: "03", title: "Deliver", text: "Orders are tracked through every status transition." },
  { step: "04", title: "Listen", text: "Delivered buyers shape the review library." },
];

export default function AboutPage() {
  return (
    <div className="space-y-14">
      <section className="grid gap-10 border-b border-line pb-12 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <Badge tone="brand">Our story</Badge>
          <h1 className="mt-5 max-w-2xl text-balance text-4xl font-extrabold tracking-tight text-ink md:text-6xl">
            Commerce should feel considered, not chaotic.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted">
            NextCart is a focused storefront for people who want useful products, transparent information and a checkout flow that respects their time.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/products" className={buttonStyles("primary", "lg")}>
              Explore the catalog <ArrowRight size={16} />
            </Link>
            <Link href="/contact" className={buttonStyles("outline", "lg")}>Talk to us</Link>
          </div>
        </div>
        <div className="border-t border-line pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          <p className="eyebrow">What we optimise for</p>
          <div className="mt-6 space-y-5">
            {[
              { label: "Product clarity", value: 92 },
              { label: "Order visibility", value: 88 },
              { label: "Support responsiveness", value: 84 },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between text-xs font-semibold text-ink">
                  <span>{item.label}</span>
                  <span>{item.value}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-soft">
                  <div className="brand-gradient h-full rounded-full" style={{ width: `${item.value}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 flex items-center gap-3 border-t border-line pt-5">
            <PackageCheck size={18} className="shrink-0 text-brand" />
            <p className="text-xs leading-5 text-muted">
              Every order moves through a defined status workflow so you always know what happens next.
            </p>
          </div>
        </div>
      </section>

      <section>
        <SectionHeading
          eyebrow="What guides us"
          title="Four simple commitments"
          description="The principles behind every product page, order update and support conversation."
        />
        <div className="mt-8 grid gap-8 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => {
            const Icon = value.icon;
            return (
              <article key={value.title}>
                <span className="tone-brand grid h-10 w-10 place-items-center rounded-xl">
                  <Icon size={18} />
                </span>
                <h3 className="mt-4 text-lg font-bold text-ink">{value.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{value.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="grid gap-8 border-t border-line pt-12 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <p className="eyebrow">How it works</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink">From browse to doorstep</h2>
          <p className="mt-4 text-sm leading-7 text-muted">
            A short, transparent path with clear checkpoints. Your cart stays with you, and your order history remains available in your account.
          </p>
        </div>
        <div className="divide-y divide-line border-y border-line">
          {milestones.map((milestone) => (
            <div key={milestone.step} className="flex items-baseline gap-4 py-4">
              <span className="font-mono text-xs font-extrabold text-brand">{milestone.step}</span>
              <div>
                <h3 className="text-base font-bold text-ink">{milestone.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted">{milestone.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-6 border-t border-line pt-10">
        <div className="max-w-xl">
          <p className="eyebrow">Stay in the loop</p>
          <h2 className="mt-2 text-2xl font-bold text-ink md:text-3xl">Questions before you buy?</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Our team can help with product details, orders and returns.</p>
        </div>
        <Link href="/contact" className={buttonStyles("primary", "lg")}>Contact support</Link>
      </section>
    </div>
  );
}
