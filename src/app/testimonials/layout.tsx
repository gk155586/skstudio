import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Client Testimonials & Reviews",
  description:
    "Read 5.0-star reviews from 1,200+ families and couples who trusted SK Photo Studio Pune for maternity, newborn, baby, and wedding photography.",
  alternates: { canonical: "/testimonials" },
};

export default function TestimonialsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
