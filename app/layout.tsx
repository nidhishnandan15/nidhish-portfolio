import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Footer, Header, ThemeScript } from "@/components/Chrome";
import { profile } from "@/data/profile";
import { registerCounts } from "@/data/projects";
import "./globals.css";

const display = Archivo({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const text = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-text",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const description = `Technical Program Manager and Solutions Architect with 10+ years delivering cloud-native SaaS, ERP, mobile and AI-enabled products. A register of ${registerCounts.total} records: ${registerCounts.delivered} delivered engagements and ${registerCounts.blueprint} solution blueprints across ${registerCounts.industries} industries.`;

export const metadata: Metadata = {
  metadataBase: new URL("https://nidhishnandan.vercel.app"),
  title: {
    default: `${profile.name} — Technical Program Manager & Solutions Architect`,
    template: `%s — ${profile.name}`,
  },
  description,
  keywords: [
    "Technical Program Manager",
    "Solutions Architect",
    "Enterprise Architecture",
    "AI-driven SDLC",
    "Claude Code",
    "ERP",
    "SAP",
    "NetSuite",
    "Agile delivery",
    "Jira",
    "Chandigarh",
  ],
  authors: [{ name: profile.name, url: profile.linkedin }],
  creator: profile.name,
  openGraph: {
    type: "website",
    title: `${profile.name} — Technical Program Manager & Solutions Architect`,
    description,
    siteName: profile.name,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: profile.name, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#06121f" },
    { media: "(prefers-color-scheme: light)", color: "#f4f6f8" },
  ],
  width: "device-width",
  initialScale: 1,
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.titles.join(", "),
  email: `mailto:${profile.email}`,
  telephone: profile.phone,
  address: { "@type": "PostalAddress", addressLocality: "Chandigarh", addressCountry: "IN" },
  url: "https://nidhishnandan.vercel.app",
  sameAs: [profile.linkedin, profile.github],
  description: profile.summary,
  knowsAbout: [
    "Technical Program Management",
    "Solutions Architecture",
    "Enterprise Architecture",
    "AI-driven SDLC",
    "ERP implementation",
    "Agile delivery",
  ],
  alumniOf: profile.education.map((e) => ({
    "@type": "CollegeOrUniversity",
    name: e.institution,
  })),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
      </head>
      <body className={`${display.variable} ${text.variable} ${mono.variable}`}>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <div className="sheet-rule sheet-rule--left" aria-hidden="true" />
        <div className="sheet-rule sheet-rule--right" aria-hidden="true" />
        <div className="sheet">
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </div>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
