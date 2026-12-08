import assert from "node:assert/strict";
import test from "node:test";
import { buildPublicMapListings, publicMapFingerprint } from "../src/lib/public-map-listings.ts";

const row = {
  id: "abc",
  businessName: "  Example Business  ",
  businessAddress: "3 Public Street",
  profileSlug: "example-business",
  status: "APPROVED",
  category: { name: "Retail" },
  phone: "private-phone",
  user: { email: "private-email" },
};
const pins = { abc: { fingerprint: publicMapFingerprint("Example Business", "3 Public Street"), latitude: 44, longitude: -79, locality: "Keswick" } };

test("returns only the public contract and canonical URL for approved, reviewed business", () => {
  assert.deepEqual(buildPublicMapListings([row], pins), [{
    id: "abc", name: "Example Business", category: "Retail", latitude: 44, longitude: -79,
    profileUrl: "https://minaretnetwork.ca/professional/example-business", locality: "Keswick", businessAddress: "3 Public Street",
  }]);
});
test("omits unknown, suspended, new address, missing address, or renamed profiles", () => {
  assert.deepEqual(buildPublicMapListings([
    { ...row, id: "toString" }, { ...row, status: "SUSPENDED" },
    { ...row, businessAddress: "10 Other Street" }, { ...row, businessAddress: null },
    { ...row, businessName: "A different business" },
  ], pins), []);
});
test("rejects invalid points and handles a stable profile-ID URL", () => {
  assert.deepEqual(buildPublicMapListings([row], { abc: { ...pins.abc, latitude: 91 } }), []);
  assert.deepEqual(buildPublicMapListings([row], { abc: { ...pins.abc, longitude: NaN } }), []);
  assert.deepEqual(buildPublicMapListings([row], { abc: { ...pins.abc, longitude: 0, latitude: 0 } }), []);
  assert.equal(buildPublicMapListings([{ ...row, profileSlug: null }], pins)[0].profileUrl,
    "https://minaretnetwork.ca/professionals/abc");
});

test("adds exact published text and public listing photo only after approved pin matching", () => {
  const imageUrl = "https://osmlhdskgvigfprzpnrn.supabase.co/storage/v1/object/public/professional-photos/demo/abc/photo.webp";
  const [rich] = buildPublicMapListings([{ ...row, bio: " Verified profile text.\nSecond line. ", photoUrl: imageUrl + "?t=123" }], pins);
  assert.equal(rich.description, "Verified profile text.\nSecond line.");
  assert.equal(rich.imageUrl, imageUrl);
  assert.equal(rich.businessAddress, "3 Public Street");
  assert.deepEqual(buildPublicMapListings([{ ...row, status: "PENDING", bio: "draft", photoUrl: imageUrl }], pins), []);
  const [blank] = buildPublicMapListings([{ ...row, bio: " ", logoUrl: imageUrl, user: { avatarUrl: imageUrl } }], pins);
  assert.equal(blank.description, undefined);
  assert.equal(blank.imageUrl, undefined);
  for (const photoUrl of [imageUrl.replace("public/", "sign/"), imageUrl.replace("https:", "http:"), imageUrl.replace(".co", ".co.example"), imageUrl.replace("https://", "https://user@"), imageUrl.replace("professional-photos/", "user-avatars/")]) {
    assert.equal(buildPublicMapListings([{ ...row, photoUrl }], pins)[0].imageUrl, undefined);
  }
});
