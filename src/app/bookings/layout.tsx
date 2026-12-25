import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Bookings & Studio Messages",
  description: "Client booking dashboard and studio messaging for SK Photo Studio Pune.",
  robots: { index: false, follow: false },
};

export default function BookingsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
