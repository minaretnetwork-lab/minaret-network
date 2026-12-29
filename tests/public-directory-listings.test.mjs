import assert from "node:assert/strict";
import test from "node:test";
import { buildSearchKeywords } from "../src/lib/directory-search-keywords.ts";
import { buildPublicDirectoryListings, publicDirectoryVersion } from "../src/lib/public-directory-listings.ts";

const plumber = { name: "Plumber", slug: "plumber", isActive: true };
const plumberBusiness = {
  id: "contractor-1",
  status: "APPROVED",
  businessName: " A Plumbing ",
  profileSlug: "a-plumbing",
  category: plumber,
  categories: [plumber, { name: "Electrician", slug: "electrician", isActive: true }, { name: "Inactive", slug: "inactive", isActive: false }],
  user: { displayName: "Account Display", firstName: "First", lastName: "Last", email: "not-public@example.invalid" },
  phone: "not public",
  businessAddress: "not public",
  latitude: 0,
};

test("version one exposes only the exact public schema and active deduplicated category labels", () => {
  assert.equal(publicDirectoryVersion, 1);
  assert.deepEqual(buildPublicDirectoryListings([plumberBusiness]), [{
    id: "contractor-1", name: "A Plumbing", category: "Plumber", categorySlug: "plumber",
    profileUrl: "https://minaretnetwork.ca/professional/a-plumbing",
    categories: [{ name: "Plumber", slug: "plumber" }, { name: "Electrician", slug: "electrician" }],
    searchKeywords: buildSearchKeywords({ name: "A Plumbing", categories: [plumber, { name: "Electrician", slug: "electrician" }] }),
  }]);
});

test("uses the directory display name and ID fallback for a public profile with no usable slug", () => {
  const [row] = buildPublicDirectoryListings([{ ...plumberBusiness, businessName: null, profileSlug: "../.." }]);
  assert.equal(row.name, "Account Display");
  assert.equal(row.profileUrl, "https://minaretnetwork.ca/professionals/contractor-1");
});

test("public view reflects additions, changed approval, deletion, and inactive primary category", () => {
  const newListing = { ...plumberBusiness, id: "contractor-2" };
  assert.deepEqual(buildPublicDirectoryListings([plumberBusiness]).map(x => x.id), ["contractor-1"]);
  assert.deepEqual(buildPublicDirectoryListings([plumberBusiness, newListing]).map(x => x.id), ["contractor-1", "contractor-2"]);
  assert.deepEqual(buildPublicDirectoryListings([{ ...plumberBusiness, status: "PENDING" }, newListing]).map(x => x.id), ["contractor-2"]);
  assert.deepEqual(buildPublicDirectoryListings([newListing]).map(x => x.id), ["contractor-2"]);
  assert.deepEqual(buildPublicDirectoryListings([{ ...newListing, category: { ...plumber, isActive: false } }]), []);
});

test("publishes only an eligible website on an approved listing", () => {
  const [row] = buildPublicDirectoryListings([{ ...plumberBusiness, website: " HTTPS://WWW.Business.ca/services " }]);
  assert.equal(row.websiteUrl, "https://www.business.ca/services");
  assert.equal(buildPublicDirectoryListings([{ ...plumberBusiness, website: "https://business.ca", status: "PENDING" }]).length, 0);
  for (const website of [
    "business.ca", "http://business.ca/", "javascript:alert(1)", "tel:123", "https://user@business.ca/",
    "https://business.ca:8443/", "https://127.0.0.1/", "https://[::1]/", "https://admin.lan/",
    "https://wa.me/123", "https://api.whatsapp.com/send", "https://business.ca/?token=private",
    "https://business.ca/#private", "https://business.ca\\test", "https:///business.ca/",
  ]) {
    const [entry] = buildPublicDirectoryListings([{ ...plumberBusiness, website }]);
    assert.equal(Object.hasOwn(entry, "websiteUrl"), false, website);
  }
});
