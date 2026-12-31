// Business details used by the page, the footer, the privacy page and the
// structured data for Google. Change them here and they change everywhere.

export const SITE = {
  name: "Open Door Yoga",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://opendooryogaglasgow.vercel.app",
  phone: "0141 496 0182",
  phoneHref: "tel:+441414960182",
  email: "hello@opendooryoga.example",
  address: {
    street: "First Floor, 18 Brunswick Lane",
    city: "Glasgow",
    region: "Scotland",
    postcode: "G1 1TF",
  },
  geo: { latitude: 55.8587, longitude: -4.2462 },
  areas: ["Merchant City", "Glasgow city centre", "Trongate", "Dennistoun", "Finnieston", "Southside"],
  hours: [
    { label: "Monday to Friday", days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "11:30", closes: "19:15" },
    { label: "Saturday", days: ["Saturday"], opens: "09:30", closes: "11:30" },
  ],
} as const;
