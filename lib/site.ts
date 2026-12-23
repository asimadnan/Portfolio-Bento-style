export const siteOrigin = "https://www.asimadnan.com"

export const author = {
  name: "Asim Adnan Eijaz",
  jobTitle: "Senior Applied AI Engineer",
  email: "hello@asimadnan.com",
  bio: "Asim is a senior applied AI engineer in Sydney, Australia. He builds production AI agents and data systems, with a background in software engineering, data science and applied AI research.",
  profiles: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/asimadnan/" },
    { label: "GitHub", href: "https://github.com/asimadnan" },
    { label: "X", href: "https://x.com/asimadnan" },
    { label: "Medium", href: "https://medium.com/@asimadnan" },
  ],
}

/** Every booking button on the site uses this link. */
export const bookingHref = "https://calendly.com/asimadnan/"

// Every page describes the same person, so search engines can join them up by @id.
export const personSchema = {
  "@type": "Person",
  "@id": `${siteOrigin}/#asim`,
  name: author.name,
  alternateName: "Asim Adnan",
  jobTitle: author.jobTitle,
  url: siteOrigin,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Sydney",
    addressCountry: "AU",
  },
  sameAs: [
    ...author.profiles.map(({ href }) => href),
    "https://digitalhealthcrc.com/talent-hub/asim-adnan-eijaz/",
  ],
}
