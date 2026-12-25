export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://skstudio.store").replace(/\/+$/, "");

export const PRIMARY_ADMIN_EMAIL = "ganeshkalapadgk@gmail.com";

export const ADMIN_IDENTIFIERS = [
  "ganeshkalapadgk@gmail.com",
  "admin",
  "admin@skstudio.store",
  "skstudiopune@gmail.com",
  "9307112119",
  "+91 93071 12119",
  "+919307112119",
] as const;

export const STUDIO_INFO = {
  name: "SK Photo Studio Pune",
  shortName: "SK Studio Pune",
  phone: "+91 93071 12119",
  rawPhone: "919307112119",
  email: "skstudiopune@gmail.com",
  adminEmail: PRIMARY_ADMIN_EMAIL,
  address: "Sakubai Gawali Gardan, Shriram Colony, Bhosari, Pune, Maharashtra 411039",
  hours: "Monday - Sunday: 9:00 AM - 8:00 PM",
  mapsUrl: "https://maps.app.goo.gl/BNVEcSovZRCPRdaj7",
  instagram: "https://www.instagram.com/sk_kids_pune",
  youtube: "https://www.youtube.com/@dbartworks-thepremiumweddi5090",
  facebook: "https://www.facebook.com/banwarideepankshi/",
  geo: {
    latitude: 18.6298,
    longitude: 73.8475,
  },
} as const;

export function isAdminUser(user: { role?: string; email?: string } | null | undefined): boolean {
  if (!user) return false;
  const emailLower = (user.email || "").trim().toLowerCase();
  return user.role === "admin" || emailLower === PRIMARY_ADMIN_EMAIL;
}
