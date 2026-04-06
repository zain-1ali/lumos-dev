import type { ReactNode } from "react";

import type { Metadata } from "next";
import { SessionProvider } from "next-auth/react";

import { Toaster } from "@/components/ui/sonner";
import { APP_CONFIG } from "@/config/app-config";
import { PREFERENCE_DEFAULTS } from "@/lib/preferences/preferences-config";
import { ThemeBootScript } from "@/scripts/theme-boot";
import { PreferencesStoreProvider } from "@/stores/preferences/preferences-provider";

import "./globals.css";

/** Runtime Google Fonts bundle (avoids `next/font` build-time fetch). */
const GOOGLE_FONTS_STYLESHEET_HREF =
  "https://fonts.googleapis.com/css2?" +
  [
    "family=DM+Sans:wght@400;500;600;700",
    "family=Gabriela",
    "family=Geist:wght@400;500;600;700",
    "family=Geist+Mono:wght@400;500;600;700",
    "family=Great+Vibes",
    "family=Inter:wght@400;500;600;700",
    "family=Manrope:wght@400;500;600;700",
    "family=Nunito:wght@400;500;600;700",
    "family=Outfit:wght@400;500;600;700",
    "family=Plus+Jakarta+Sans:wght@400;500;600;700",
    "family=Poppins:wght@400;500;600",
    "family=Roboto:wght@400;500;700",
    "display=swap",
  ].join("&");

const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: APP_CONFIG.meta.title,
    template: `%s | ${APP_CONFIG.name}`,
  },
  description: APP_CONFIG.meta.description,
  applicationName: APP_CONFIG.name,
  icons: {
    icon: [{ url: "/logo.svg", type: "image/svg+xml" }],
    shortcut: "/logo.svg",
    apple: "/logo.svg",
  },
  openGraph: {
    type: "website",
    title: APP_CONFIG.meta.title,
    description: APP_CONFIG.meta.description,
    siteName: APP_CONFIG.name,
    images: [
      {
        url: "/logo.svg",
        width: 155,
        height: 33,
        alt: `${APP_CONFIG.name} logo`,
      },
    ],
  },
  twitter: {
    card: "summary",
    title: APP_CONFIG.meta.title,
    description: APP_CONFIG.meta.description,
    images: ["/logo.svg"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const { theme_mode, theme_preset, content_layout, navbar_style, sidebar_variant, sidebar_collapsible, font } =
    PREFERENCE_DEFAULTS;
  return (
    <html
      lang="en"
      data-theme-mode={theme_mode}
      data-theme-preset={theme_preset}
      data-content-layout={content_layout}
      data-navbar-style={navbar_style}
      data-sidebar-variant={sidebar_variant}
      data-sidebar-collapsible={sidebar_collapsible}
      data-font={font}
      suppressHydrationWarning
    >
      <head>
        {process.env.NEXT_PUBLIC_DISABLE_GOOGLE_FONTS !== "1" ? (
          <>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            <link rel="stylesheet" href={GOOGLE_FONTS_STYLESHEET_HREF} />
          </>
        ) : null}
        {/* Applies theme and layout preferences on load to avoid flicker and unnecessary server rerenders. */}
        <ThemeBootScript />
      </head>
      <body className="min-h-screen antialiased">
        <SessionProvider>
          <PreferencesStoreProvider
            themeMode={theme_mode}
            themePreset={theme_preset}
            contentLayout={content_layout}
            navbarStyle={navbar_style}
            font={font}
          >
            {children}
            <Toaster />
          </PreferencesStoreProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
