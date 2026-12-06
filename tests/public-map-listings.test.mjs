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
    profileUrl: "https://minaretnetwork.ca/professional/example-business", locality: "Keswick",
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
