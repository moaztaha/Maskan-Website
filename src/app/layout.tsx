import type { ReactNode } from "react";
import { Inter, Geist } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { cn } from "@/lib/utils";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { ThemeAwareToaster } from "@/components/layout/ThemeAwareToaster";
import { Metadata } from "next";


export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL!),

  title: {
    default: "Maskan | Find Your Perfect Property",
    template: "%s | Maskan",
  },

  description:
    "Discover properties for sale and rent with Maskan. Find apartments, villas, and more.",

  applicationName: "Maskan",
};

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });


const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const themeInitializer = `(() => {
  try {
    const savedTheme = window.localStorage.getItem("maskan-theme");
    const isDark = savedTheme === "dark" || (savedTheme !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", isDark);
  } catch {
    document.documentElement.classList.toggle("dark", window.matchMedia("(prefers-color-scheme: dark)").matches);
  }
})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={cn(inter.variable, geist.variable)}
      suppressHydrationWarning
    >
      <body>
        <Script id="theme-initializer" strategy="beforeInteractive">
          {themeInitializer}
        </Script>
        <MotionProvider>
          {children}
          <ThemeAwareToaster />
        </MotionProvider>
      </body>
    </html>
  );
}
