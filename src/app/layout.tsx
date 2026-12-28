import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  // The picture shown with a shared link is opengraph-image.png. kushi.family loads it from the app's address too.
  metadataBase: new URL("https://app.kushi.family"),
  title: "Kushi.family",
  description: "Helps men in India drink less, together with their family.",
  openGraph: { type: "website", siteName: "Kushi.family" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#1F7A78" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
