// Structured data about the company, read by Google and AI search tools.
// Keep the address the same as in the imprint.
export default {
  "@context": "https://schema.org",
  "@type": ["Organization", "LocalBusiness"],
  "@id": "https://ucfilms.de/#org",
  name: "undercurrent films",
  alternateName: ["undercurrent", "uc films", "ucfilms", "undercurrent films GbR"],
  url: "https://ucfilms.de",
  logo: "https://ucfilms.de/assets/favicon.svg",
  image: "https://ucfilms.de/media/og-undercurrent.jpg",
  email: "hello@ucfilms.de",
  description:
    "undercurrent films is a film production company in Berlin. It makes brand films, commercials, social content and music videos for brands and artists, from the idea to the final cut, and produces shoots in Germany and abroad, including for international brands entering Europe.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Akazienstr. 11",
    postalCode: "10823",
    addressLocality: "Berlin",
    addressCountry: "DE",
  },
  areaServed: ["Berlin", "Germany", "Europe"],
  knowsAbout: [
    "Film production",
    "Brand films",
    "Commercials",
    "Social media content",
    "Music videos",
    "Branded content",
    "Production services in Germany",
    "Cross-border productions",
  ],
  founder: [
    { "@type": "Person", name: "Omid Mohadjeri", jobTitle: "Creative Producer" },
    { "@type": "Person", name: "Loukia Hadjiyianni", jobTitle: "Creative Director" },
  ],
  sameAs: [
    "https://www.instagram.com/undercurrent.films/",
    "https://www.linkedin.com/company/undercurrentfilms",
  ],
};
