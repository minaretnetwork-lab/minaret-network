import assert from "node:assert/strict";
import test from "node:test";
import { getPublicListingContact, getPublicMapContact } from "../src/lib/public-listing-contacts.ts";
import { buildPublicMapListings, publicMapFingerprint } from "../src/lib/public-map-listings.ts";

const listing = {
  status: "APPROVED", id: "example", businessName: "Test Company", businessAddress: "123 Test",
  category: { name: "Cleaning" }, profileSlug: "test-company", phone: "(416) 555-0100",
  email: "business@example.com", whatsapp: "+1 (647) 555-0101",
  user: { phone: "+14165550102", whatsapp: "+14165550103", email: "private@example.com" },
  submitter: { phone: "+14165550104", email: "submission@example.com" },
};
const pins = { example: { fingerprint: publicMapFingerprint("Test Company", "123 Test"), latitude: 43.5, longitude: -79.4, locality: "Toronto" } };

test("anonymous approved only: listing contacts are normalized and limited to the UI contracts", () => {
  const wanted = { phoneE164: "+14165550100", whatsappUrl: "https://wa.me/16475550101" };
  assert.deepEqual(getPublicMapContact(listing), wanted);
  assert.deepEqual(getPublicListingContact(listing), { ...wanted, email: "business@example.com" });
  const [result] = buildPublicMapListings([listing], pins);
  assert.deepEqual(result.contact, wanted);
  assert(!JSON.stringify(result).includes("@"));
});

test("no contact for nonpublic listings; no WhatsApp or account fallback", () => {
  for (const status of ["PENDING", "REJECTED", "SUSPENDED", "HIDDEN"]) {
    assert.equal(getPublicMapContact({ ...listing, status }), undefined);
    assert.deepEqual(getPublicListingContact({ ...listing, status }), {});
    assert.deepEqual(buildPublicMapListings([{ ...listing, status }], pins), []);
  }
  assert.deepEqual(getPublicMapContact({ ...listing, whatsapp: null }), { phoneE164: "+14165550100" });
  assert.deepEqual(getPublicListingContact({ ...listing, phone: null, email: null, whatsapp: null }), {});
  assert.equal(getPublicMapContact({ ...listing, phone: "+14165550100;ext=45", whatsapp: "https://wa.me/+16475550101" }), undefined);
  assert.deepEqual(getPublicListingContact({ ...listing, email: "first%0abcc@example.com", phone: null, whatsapp: null }), {});
});

test("anonymous card serialization excludes account email, admin details, and raw contact data", async () => {
  const { buildPublicProfessionalCard } = await import("../src/lib/public-professional-card.ts");
  const card = buildPublicProfessionalCard({
    ...listing,
    website: "https://business.ca/",
    claimInviteToken: "never-expose-claim-token",
    createdByAdminId: "never-expose-admin-id",
    categories: [],
    serviceAreas: [{ name: "Toronto" }],
    badges: [], recommendations: [{ status: "PENDING", rating: 2 }],
  });
  assert.equal(card.contact.email, "business@example.com");
  assert.equal(card.website, "https://business.ca/");
  assert.deepEqual(card.recommendations, []);
  const json = JSON.stringify(card);
  assert(!/never-expose|private@example|submission@example|555010[234]/.test(json));
  assert(!Object.hasOwn(card,"phone"));
  assert(!Object.hasOwn(card,"whatsapp"));
});
