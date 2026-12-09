import type { Metadata } from "next";
import { Fraunces, Sora } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Providers } from "@/components/providers";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "WONK"],
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Socion",
    template: "%s · Socion",
  },
  description:
    "Discover how you metabolize information. Explore classical Model A, and meet people through type — without pretending a test can see you perfectly.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fraunces.variable} ${sora.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-ink text-copy antialiased">
        <Providers>
          <SiteHeader />
          <main className="relative flex-1">{children}</main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
