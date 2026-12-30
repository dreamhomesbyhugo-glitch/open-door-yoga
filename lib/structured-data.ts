// Business details for Google, built from the same data the page shows.
// HealthClub is schema.org's closest type for a yoga studio.

import { SITE } from "@/content/site";
import { CLASSES } from "@/content/classes";
import { getPrices } from "@/lib/prices";

export function structuredData() {
  const { address, geo } = SITE;
  const prices = getPrices();
  const amounts = prices.map((p) => p.pence);
  return {
    "@context": "https://schema.org",
    "@type": "HealthClub",
    "@id": `${SITE.url}/#business`,
    name: SITE.name,
    description: "Small, beginner-friendly yoga classes in Glasgow. Your first class is free.",
    url: SITE.url,
    telephone: "+441414960182",
    email: SITE.email,
    image: `${SITE.url}/images/studio.jpg`,
    logo: `${SITE.url}/logo.svg`,
    currenciesAccepted: "GBP",
    priceRange: `£${(Math.min(...amounts) / 100).toFixed(2)} to £${(Math.max(...amounts) / 100).toFixed(2)}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: address.street,
      addressLocality: address.city,
      addressRegion: address.region,
      postalCode: address.postcode,
      addressCountry: "GB",
    },
    geo: { "@type": "GeoCoordinates", ...geo },
    areaServed: SITE.areas.map((name) => ({ "@type": "Place", name: name.includes("Glasgow") ? name : `${name}, Glasgow` })),
    openingHoursSpecification: SITE.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days.map((d) => `https://schema.org/${d}`),
      opens: h.opens,
      closes: h.closes,
    })),
    employee: { "@type": "Person", name: "Isla Rennie", jobTitle: "Yoga teacher" },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Classes and passes",
      itemListElement: [
        { "@type": "Offer", name: "First class", price: "0.00", priceCurrency: "GBP", itemOffered: { "@type": "Service", name: CLASSES.map((c) => c.name).join(", ") } },
        ...prices.map((p) => ({
          "@type": "Offer",
          name: p.name,
          price: (p.pence / 100).toFixed(2),
          priceCurrency: "GBP",
          itemOffered: { "@type": "Service", name: p.name, ...(p.detail && { description: p.detail }) },
        })),
      ],
    },
  };
}
