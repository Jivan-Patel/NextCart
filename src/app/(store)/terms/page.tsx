import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "Read the terms that govern orders, returns and use of NextCart.",
};

const sections = [
  {
    title: "Using the storefront",
    paragraphs: [
      "You may browse the catalog, create an account and place orders for personal use. Product information is presented as accurately as possible, but images are for illustration and may differ slightly from the delivered item.",
      "Prices are shown in Indian rupees and exclude any applicable state-level charges unless stated at checkout. We may update product details and availability as the catalog changes.",
    ],
  },
  {
    title: "Orders and payment",
    paragraphs: [
      "Orders are created with a Pending status and move through confirmed, shipped and delivered states. Cash on Delivery is the supported payment method; no card or online payment is collected on this storefront.",
      "Stock is reduced when an order is placed. If an item cannot be fulfilled, we will contact you and cancel the affected order with an updated status.",
    ],
  },
  {
    title: "Delivery and returns",
    paragraphs: [
      "Delivery timelines depend on your location and courier availability. Order status updates are visible in your account so you can follow progress from placement to delivery.",
      "Return requests can be made within seven days of delivery for eligible items. Approved returns restore the product to stock and are recorded against the original order.",
    ],
  },
  {
    title: "Reviews and content",
    paragraphs: [
      "Only users with a delivered order containing a product may submit a review. One review is allowed per user per product, and reviews can be edited or removed by their author.",
      "Do not submit abusive, misleading or unrelated content. We may remove reviews that do not describe the purchased product.",
    ],
  },
  {
    title: "Accounts and privacy",
    paragraphs: [
      "You are responsible for keeping account credentials secure and for activity that occurs under your account. Role and ownership checks are enforced on account and order resources.",
      "Basic account details are used to operate the storefront, fulfil orders and provide support. We do not sell personal information.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="space-y-12">
      <section className="border-b border-line pb-10">
        <div className="max-w-3xl">
          <Badge tone="brand">Legal</Badge>
          <h1 className="mt-5 text-balance text-4xl font-extrabold tracking-tight text-ink md:text-6xl">
            Terms that keep things clear.
          </h1>
          <p className="mt-5 text-base leading-7 text-muted">
            These terms explain how orders, deliveries, returns and reviews work on NextCart.
          </p>
          <p className="mt-4 text-xs text-muted">Last updated: 29 November 2026</p>
        </div>
      </section>

      <section className="grid gap-10 lg:grid-cols-[0.65fr_1.35fr]">
        <div className="h-fit border-b border-line pb-6 lg:sticky lg:top-6 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-8">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-brand" />
            <p className="eyebrow">At a glance</p>
          </div>
          <ul className="mt-5 space-y-3 text-sm text-muted">
            {sections.map((section, index) => (
              <li key={section.title} className="flex gap-3">
                <span className="font-mono text-xs font-bold text-brand">{String(index + 1).padStart(2, "0")}</span>
                <span>{section.title}</span>
              </li>
            ))}
          </ul>
          <Link href="/contact" className={buttonStyles("outline", "sm", "mt-6 w-full")}>
            Ask a question
          </Link>
        </div>

        <div className="divide-y divide-line">
          {sections.map((section, index) => (
            <article key={section.title} className="py-7 first:pt-0">
              <SectionHeading
                eyebrow={`Section ${String(index + 1).padStart(2, "0")}`}
                title={section.title}
                className="mb-4"
              />
              <div className="space-y-3">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="text-sm leading-7 text-muted">{paragraph}</p>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
