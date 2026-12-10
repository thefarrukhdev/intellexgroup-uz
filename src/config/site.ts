/**
 * Site-wide constants: canonical URL and the legal entity. Pure data, safe to
 * import from server and client code alike.
 */

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://www.intellexgroup.uz";

/** Bare host for display (no scheme, no www). */
export const SITE_HOST = new URL(SITE_URL).host.replace(/^www\./, "");

const PHONE = "+998 90 449 08 93";
const EMAIL = "info@intellexgroup.uz";
const TELEGRAM_HANDLE = "intellex_group";

export const COMPANY = {
  brandName: "INTELLEX",
  brandSub: "GROUP",
  legalName: '"INTELLEX GROUP" MAS\'ULIYATI CHEKLANGAN JAMIYATI',
  legalShort: "INTELLEX GROUP MChJ",
  tin: "312 932 219",
  legalAddress: "Samarqand viloyati, Samarqand tumani, Pulimugob MFY, Umar Hayyom ko'chasi, 412-uy",
  city: "Samarqand, O'zbekiston",
  founded: 2024,
  phone: { display: PHONE, href: `tel:${PHONE.replace(/\s+/g, "")}` },
  email: { display: EMAIL, href: `mailto:${EMAIL}` },
  telegram: { handle: `@${TELEGRAM_HANDLE}`, href: `https://t.me/${TELEGRAM_HANDLE}` },
  instagram: { href: "https://www.instagram.com/intellexgroup.uz/" },
} as const;
