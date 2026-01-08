import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Toaster } from "sonner";
import { ConvexClientProvider } from "@/providers/convex-client-provider";
import { PostHogProviderWrapper } from "@/providers/posthog-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Convex NextFaster - High Performance E-commerce",
    template: "%s | Convex NextFaster",
  },
  description:
    "A highly performant e-commerce template using Next.js 15, Convex, Clerk, Stripe, Sentry, PostHog, and Resend",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Convex NextFaster",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="antialiased min-h-screen bg-white">
        <ConvexClientProvider>
          <PostHogProviderWrapper>
            {children}
            <Toaster richColors position="bottom-right" />
          </PostHogProviderWrapper>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
