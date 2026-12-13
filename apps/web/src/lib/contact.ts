/** The public site, for footers and the big-screen ad. */
export const SITE_DOMAIN = "roundpicks.com";

/** Where clubs write to. VITE_CONTACT_EMAIL overrides the address from the design. */
export const CONTACT_EMAIL =
  import.meta.env.VITE_CONTACT_EMAIL || `hello@${SITE_DOMAIN}`;
export const MAILTO = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("RP Instant for our club")}`;
