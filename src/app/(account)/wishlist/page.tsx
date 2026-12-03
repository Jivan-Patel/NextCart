import { WishlistView } from "@/components/account/wishlist-view";

export default function WishlistPage() {
  return (
    <section className="space-y-6">
      <header>
        <p className="eyebrow">Saved for later</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">My wishlist</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Products you saved while browsing. Remove anything you no longer need.
        </p>
      </header>
      <WishlistView />
    </section>
  );
}
