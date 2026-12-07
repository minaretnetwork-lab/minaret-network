type ListingContacts = {
  status: string;
  phone?: string | null;
  email?: string | null;
  whatsapp?: string | null;
};

export type PublicMapContact = { phoneE164?: string; whatsappUrl?: string };
export type PublicListingContact = PublicMapContact & { email?: string };

function publicPhone(value: string | null | undefined, explicitWhatsApp = false) {
  const raw = value?.trim();
  if (!raw || !/^\+?[\d ().-]+$/.test(raw)) return;
  const digits = raw.replace(/[^\d]/g, "");
  const international = raw.startsWith("+") || (explicitWhatsApp && digits.length >= 11);
  const e164 = international ? `+${digits}` : digits.length === 10 && /^[2-9]/.test(digits)
    ? `+1${digits}` : digits.length === 11 && /^1[2-9]/.test(digits) ? `+${digits}` : undefined;
  return e164 && /^\+[1-9]\d{7,14}$/.test(e164) ? e164 : undefined;
}

export function getPublicMapContact(listing: ListingContacts): PublicMapContact | undefined {
  if (listing.status !== "APPROVED") return;
  const phoneE164 = publicPhone(listing.phone);
  // No ordinary phone or account contact fallback, even for legacy listings.
  const whatsapp = publicPhone(listing.whatsapp, true);
  if (!phoneE164 && !whatsapp) return;
  return {
    ...(phoneE164 ? { phoneE164 } : {}),
    ...(whatsapp ? { whatsappUrl: `https://wa.me/${whatsapp.slice(1)}` } : {}),
  };
}

export function getPublicListingContact(listing: ListingContacts): PublicListingContact {
  if (listing.status !== "APPROVED") return {};
  const email = listing.email?.trim();
  // A single address only; no mailto headers, multiple recipients, or controls.
  const validEmail = email && email.length <= 254 && /^[a-z0-9.!$'&*+=_~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email);
  return { ...getPublicMapContact(listing), ...(validEmail ? { email } : {}) };
}
