import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact & Book a Photoshoot in Pune",
  description:
    "Book your wedding, maternity, baby, or theme photoshoot at SK Photo Studio Pune (Ganesh Nagar, Bopkhel, Pimpri-Chinchwad). Call or WhatsApp +91 93071 12119.",
  alternates: { canonical: "/contact" },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
