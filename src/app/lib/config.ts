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
  address: "Ventila Park Colony, Ventila Building, Shop 1, Ganesh Nagar, Bopkhel, Pimpri-Chinchwad, Pune, Maharashtra 411031",
  streetAddress: "Ventila Park Colony, Ventila Building, Shop 1, Ganesh Nagar, Bopkhel",
  postalCode: "411031",
  hours: "Monday - Sunday: 9:00 AM - 8:00 PM",
  mapsUrl: "https://maps.app.goo.gl/EQD3XCnd3bNyd8GG6",
  mapsEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3781.5517749061946!2d73.86130047503949!3d18.594235782513728!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc2c7261de80b6d%3A0xabaa143df02db540!2sSK%20STUDIO%20PUNE!5e0!3m2!1sen!2sin!4v1798607699405!5m2!1sen!2sin",
  googlePlaceQuery: "SK STUDIO PUNE Ventila park colony Ganesh Nagar Bopkhel Pimpri-Chinchwad Maharashtra 411031",
  instagram: "https://www.instagram.com/sk_kids_pune",
  youtube: "https://www.youtube.com/@dbartworks-thepremiumweddi5090",
  facebook: "https://www.facebook.com/banwarideepankshi/",
  geo: {
    latitude: 18.594235782513728,
    longitude: 73.86130047503949,
  },
} as const;

export function isAdminUser(user: { role?: string; email?: string } | null | undefined): boolean {
  if (!user) return false;
  const emailLower = (user.email || "").trim().toLowerCase();
  return user.role === "admin" || emailLower === PRIMARY_ADMIN_EMAIL;
}
