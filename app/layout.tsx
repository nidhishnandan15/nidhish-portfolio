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

const description = `Developer, Technical Project Manager and Solutions Architect with 10+ years building and delivering cloud-native SaaS, ERP, mobile and AI-enabled products. ${registerCounts.total} pieces of work across ${registerCounts.industries} industries: ${registerCounts.delivered} delivered for clients, ${registerCounts.completed} enterprise architectures authored end to end.`;

export const metadata: Metadata = {
  metadataBase: new URL("https://nidhish-portfolio-lake.vercel.app"),
  title: {
    default: `${profile.name} | Developer, Technical Project Manager & Solutions Architect`,
    template: `%s | ${profile.name}`,
  },
  description,
  keywords: [
    "Development",
    "Full-stack development",
    "Technical Project Manager",
    "Solutions Architect",
    "Delivery methodology",
    "SDLC methodology",
    "Agile delivery governance",
    "AI-augmented SDLC",
    "BRD FRD SRS",
    "Release management",
    "Enterprise delivery governance",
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
  // The card was declaring summary_large_image with no image, so every link
  // shared on LinkedIn, Slack or WhatsApp previewed blank.
  openGraph: {
    type: "website",
    title: `${profile.name} | Developer, Technical Project Manager & Solutions Architect`,
    description,
    siteName: profile.name,
    locale: "en_IN",
    url: "/",
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: `${profile.name}, ${profile.logoLine}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: profile.name,
    description,
    images: ["/og.jpg"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  // These tint the browser chrome on a phone, so they have to be the page's
  // real background. They were left behind by an earlier blue palette.
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0906" },
    { media: "(prefers-color-scheme: light)", color: "#fbf8f4" },
  ],
  width: "device-width",
  initialScale: 1,
  // Draw behind the notch and the home indicator; the safe-area insets in
  // the stylesheet keep content clear of both.
  viewportFit: "cover",
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.titles.join(", "),
  email: `mailto:${profile.email}`,
  telephone: profile.phone,
  address: { "@type": "PostalAddress", addressLocality: "Chandigarh", addressCountry: "IN" },
  url: "https://nidhish-portfolio-lake.vercel.app",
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
        <>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
