import type { Metadata, Viewport } from "next";
import { Geist_Mono, Montserrat, Pacifico } from "next/font/google";

import { site } from "@/data/site";

import AppWrapper from "./AppWrapper";
import "./globals.css";

const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
// The script face is only for the "P" mark.
const pacifico = Pacifico({ variable: "--font-pacifico", subsets: ["latin"], weight: "400" });

// Every tab reads "<Page> · Priya Trivedi"; the home page gets the full
// name and role. Icons and the link-preview image are the files next to
// this one (icon.png, apple-icon.png, favicon.ico, opengraph-image.png).
export const metadata: Metadata = {
  title: {
    default: `${site.name} · ${site.role}`,
    template: `%s · ${site.name}`,
  },
  description: `${site.name} — ${site.role} (${site.stack}) based in ${site.location}. ${site.intro}`,
  applicationName: site.name,
  authors: [{ name: site.name }],
  creator: site.name,
  keywords: ["Senior Frontend Engineer", "React", "Next.js", "TypeScript", site.name, "Frontend portfolio"],
  openGraph: {
    title: `${site.name} · ${site.role}`,
    description: site.intro,
    siteName: site.name,
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} · ${site.role}`,
    description: site.intro,
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${montserrat.variable} ${geistMono.variable} ${pacifico.variable}`}>
      <body className="bg-white font-sans text-[0.9rem] text-ink antialiased">
        <AppWrapper>{children}</AppWrapper>
      </body>
    </html>
  );
}
