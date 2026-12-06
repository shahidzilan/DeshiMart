import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { DM_Sans, Fraunces } from "next/font/google";
import { TabSync } from "@/components/tab-sync";
import { Toaster } from "@/components/ui/sonner";
import { siteConfig } from "@/config/site";
import { getSession } from "@/lib/auth/session";
import "./globals.css";

/** Tells the tab which account it was drawn for. Logging in or out re-renders this, so it stays current. */
async function SessionWatch() {
  const session = await getSession();
  const who = session ? `${session.profile.full_name} (${session.profile.role})` : null;
  return <TabSync userId={session?.userId ?? null} who={who} />;
}

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable} h-full`} suppressHydrationWarning>
      <head>
        {/* The hero enters once on load, and the page's moment may wait for its script (taste-skill motion.md, moments.md). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700);" +
              "document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)",
          }}
        />
      </head>
      <body className="flex min-h-full flex-col">
        <a href="#main" className="skip-root sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-paper focus:px-3 focus:py-2">
          Skip to content
        </a>
        {children}
        <Toaster />
        <Suspense fallback={null}>
          <SessionWatch />
        </Suspense>
      </body>
    </html>
  );
}
