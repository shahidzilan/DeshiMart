// Single source of truth for the brand. Rename the marketplace here.
export const siteConfig = {
  name: "Haat",
  tagline: "Handicrafts, GI products and fresh farm goods from across Bangladesh",
  description:
    "A marketplace for Bangladeshi handicrafts, Geographical Indication products and fresh farm goods, sold directly by approved local vendors.",
  currency: "BDT",
  locale: "en-BD",
  /**
   * Supabase only lets you edit its emails once custom SMTP is set up. Until then the password
   * reset email has a link but no code. After adding {{ .Token }} to the "Reset password"
   * template (see docs/SETUP.md), set this to true so the page asks for the code first.
   */
  resetEmailHasCode: false,
} as const;
