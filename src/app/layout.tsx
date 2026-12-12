import type { Metadata, Viewport } from "next";
import { Caveat, Geist_Mono, Instrument_Serif, Inter } from "next/font/google";
import Script from "next/script";
import { RootProvider } from "fumadocs-ui/provider/next";
import "./globals.css";
import { auth } from "@/auth";
import { SiteChrome } from "@/components/SiteChrome";
import { AuthSessionProvider } from "@/components/AuthSessionProvider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

/** Hand-drawn labels for Learn SVG diagrams — same family as product Figma PNGs. */
const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Anadi Pandharkar",
  description:
    "Product management, design, full-stack and platform engineering. Free lessons on a live product.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const session = await auth();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${geistMono.variable} ${instrument.variable} ${caveat.variable} dark h-full antialiased`}
    >
      <body className="flex min-h-screen flex-col bg-background font-sans text-foreground">
        {/* Night-only site: clear any stale Day preference and lock the dark class before paint. */}
        <Script id="theme-init" strategy="beforeInteractive">
          {`(function(){try{localStorage.removeItem("theme");}catch(e){}var r=document.documentElement.classList;r.remove("light");r.add("dark");})();`}
        </Script>
        <RootProvider
          theme={{
            enabled: true,
            defaultTheme: "dark",
            forcedTheme: "dark",
            enableSystem: false,
            attribute: "class",
            disableTransitionOnChange: true,
            hotKey: false,
          }}
          search={{ enabled: false }}
        >
          <AuthSessionProvider session={session}>
            <SiteChrome>{children}</SiteChrome>
          </AuthSessionProvider>
        </RootProvider>
      </body>
    </html>
  );
}
