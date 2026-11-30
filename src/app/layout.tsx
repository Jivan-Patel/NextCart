import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/providers/auth-provider";
import { CartSync } from "@/hooks/use-cart-sync";

export const metadata: Metadata = {
  title: {
    default: "NextCart — Curated essentials, clearly delivered",
    template: "%s | NextCart",
  },
  description:
    "A focused full-stack storefront and command center for browsing, ordering, tracking, and managing modern essentials.",
  authors: [{ name: "Patel Jivan" }],
  creator: "Patel Jivan",
  publisher: "Patel Jivan",
  icons: { icon: "/images/logo.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-canvas text-ink">
        <AuthProvider>
          <CartSync />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
