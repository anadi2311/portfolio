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
      className={`${inter.variable} ${geistMono.variable} ${instrument.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className="flex min-h-screen flex-col bg-background font-sans text-foreground">
        {/* Before paint: night unless the visitor saved Day (avoids light-paper flash). */}
        <Script id="theme-init" strategy="beforeInteractive">
          {`(function(){try{var t=localStorage.getItem("theme");if(t==="light")document.documentElement.classList.add("light");else document.documentElement.classList.add("dark");}catch(e){document.documentElement.classList.add("dark");}})();`}
        </Script>
        <RootProvider
          theme={{
            enabled: true,
            // Night with the lamp on until the visitor picks Day; their choice is remembered.
            defaultTheme: "dark",
            enableSystem: false,
            attribute: "class",
            // Theme changes ease through the palette; the home beam relies on it.
            disableTransitionOnChange: false,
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
