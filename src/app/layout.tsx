import type { Metadata, Viewport } from "next";
import "./globals.css";
import Providers from "@/components/Providers";
import { SITE_URL, STUDIO_INFO } from "@/app/lib/config";
import { atomicDb } from "@/app/lib/db";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b0b0c",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "/",
  },
  title: {
    default: "SK Photo Studio Pune | Wedding, Maternity, Baby & Newborn Photography",
    template: "%s | SK Photo Studio Pune",
  },
  description:
    "SK Photo Studio Pune is a premier professional photography studio in Ganesh Nagar, Bopkhel, Pimpri-Chinchwad specializing in cinematic wedding photography, maternity portraits (indoor & outdoor), newborn & baby shoots, and luxury handcrafted photo frames.",
  keywords: [
    "best photo studio in pune",
    "photo studio near me",
    "photo studio in bopkhel pimpri chinchwad pune",
    "SK Photo Studio Pune",
    "SK Studio Pune",
    "maternity photoshoot pune",
    "maternity photography studio pune",
    "newborn baby photoshoot pune",
    "baby photoshoot in pune",
    "pre wedding photographer pune",
    "candid wedding photographer pune",
    "custom photo frames pune",
  ],
  authors: [{ name: STUDIO_INFO.name, url: SITE_URL }],
  creator: STUDIO_INFO.name,
  publisher: STUDIO_INFO.name,
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: STUDIO_INFO.shortName,
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/icon.png",
  },
  openGraph: {
    title: "SK Photo Studio Pune | Wedding, Maternity, Baby & Newborn Photography",
    description:
      "Premier photography studio in Pune for cinematic weddings, luxury maternity gown shoots, certified-safe newborn & baby sessions, and handcrafted photo frames.",
    type: "website",
    url: SITE_URL,
    siteName: STUDIO_INFO.name,
    locale: "en_IN",
    images: [{ url: "/images/hero-desktop.jpg", width: 1200, height: 630, alt: "SK Photo Studio Pune" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SK Photo Studio Pune | Professional Photography Studio",
    description: "Cinematic weddings, luxury maternity portraits, newborn & baby shoots, and custom photo frames in Pune.",
    images: ["/images/hero-desktop.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const jsonLdData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["LocalBusiness", "Photographer"],
      "@id": `${SITE_URL}/#organization`,
      name: STUDIO_INFO.name,
      alternateName: ["SK Studio", "SK Studio Pune", "SK Photo Studio", "SKStudio"],
      url: SITE_URL,
      logo: `${SITE_URL}/icon.png`,
      image: `${SITE_URL}/images/hero-desktop.jpg`,
      description:
        "SK Photo Studio Pune specializes in cinematic wedding photography, indoor & outdoor maternity portraits, certified-safe newborn & baby shoots, and handcrafted photo frames in Ganesh Nagar, Bopkhel, Pimpri-Chinchwad, Pune.",
      telephone: "+919307112119",
      email: STUDIO_INFO.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: STUDIO_INFO.streetAddress,
        addressLocality: "Pimpri-Chinchwad, Pune",
        addressRegion: "Maharashtra",
        postalCode: STUDIO_INFO.postalCode,
        addressCountry: "IN",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: STUDIO_INFO.geo.latitude,
        longitude: STUDIO_INFO.geo.longitude,
      },
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "09:00",
        closes: "20:00",
      },
      areaServed: ["Pune", "Pimpri-Chinchwad", "Bopkhel", "Dighi", "Bhosari", "Lonavala", "Maharashtra"],
      sameAs: [STUDIO_INFO.instagram, STUDIO_INFO.youtube, STUDIO_INFO.facebook],
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: "5.0",
        reviewCount: "1400",
      },
      priceRange: "₹₹",
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Photography & Framing Services",
        itemListElement: [
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Wedding & Pre-Wedding Photography" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Maternity Portraits (Indoor & Outdoor)" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Baby & Newborn Photography" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Custom Handcrafted Photo Frames" } },
        ],
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: STUDIO_INFO.name,
      publisher: { "@id": `${SITE_URL}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${SITE_URL}/photo-frames?search={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let initialContent: Record<string, unknown> | null = null;
  try {
    initialContent = atomicDb.readJson("content.json", null);
  } catch {
    initialContent = null;
  }

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;800&family=Poppins:wght@300;400;500;600;700&family=Teko:wght@400;600&display=swap"
        />
        <link rel="icon" href="/icon.png" sizes="512x512" type="image/png" />
        <link rel="icon" href="/icon-192.png" sizes="192x192" type="image/png" />
        <link rel="icon" href="/icon-48.png" sizes="48x48" type="image/png" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdData) }}
        />
      </head>
      <body className="antialiased">
        <Providers initialContent={initialContent}>{children}</Providers>
      </body>
    </html>
  );
}
