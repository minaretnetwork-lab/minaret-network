import assert from "node:assert/strict";
import test from "node:test";
import { buildSearchKeywords, matchesDirectoryName, matchesDirectorySearch } from "../src/lib/directory-search-keywords.ts";
import { buildPublicDirectoryListings } from "../src/lib/public-directory-listings.ts";

function profile(name, slug, category, bio = "", extra = []) {
  const primary = { slug, name: category, isActive: true };
  return {
    id: "sample-" + slug, status: "APPROVED", businessName: name, profileSlug: "sample-" + slug,
    category: primary, categories: [primary, ...extra], bio,
    user: {displayName: "private", firstName: "Private", lastName: "Owner", email: "private@example.invalid"},
    phone: "4165551234", address: "private address",
  };
}

function row(name, slug, category, bio, extra) {
  return buildPublicDirectoryListings([profile(name, slug, category, bio, extra)])[0];
}

test("only evidence-backed narrower services; approved category aliases are always available", () => {
  const plumbing = row("Example Plumbing", "plumber", "Plumber", "Emergency repairs, drain cleaning, backflow prevention.");
  assert(matchesDirectorySearch(plumbing, "plumbing services near me"));
  assert(matchesDirectorySearch(plumbing, "emergency plumber"));
  assert(matchesDirectorySearch(plumbing, "clogged drain"));
  assert(matchesDirectorySearch(plumbing, "backflow prevention"));
  assert(!matchesDirectorySearch(plumbing, "furnace"));
  const blank = row("Example Plumber", "plumber", "Plumber", "");
  assert(matchesDirectorySearch(blank, "plumbing"));
  assert(!matchesDirectorySearch(blank, "emergency plumbing"));
});

test("description, secondary category, accented spelling and natural phrases", () => {
  const catering = row("Café Sample", "restaurant-catering", "Restaurant / Catering", "Homemade, Pakistani tiffin service");
  assert(matchesDirectoryName(catering, "CAFE sam"));
  assert(matchesDirectorySearch(catering, "Pakistani food"));
  assert(matchesDirectorySearch(catering, "home cooked tiffin near me"));
  assert(!matchesDirectorySearch(catering, "Chinese"));
  const multi = row("Example Tech", "web-developer", "Web Developer", "AI-powered software development, business automation", [{name:"IT Consultant",slug:"it-consultant",isActive:true}]);
  assert(matchesDirectorySearch(multi, "AI software"));
  assert(matchesDirectorySearch(multi, "technology consulting"));
  assert(matchesDirectorySearch(multi, "workflow automation"));
  assert(!matchesDirectorySearch(multi, "home renovation"));
});

test("future approved or updated listing is automatically enriched, unapproved/inactive is excluded", () => {
  const candidate = profile("Example Learning", "islamic-school-school", "Islamic School / School", "Academic programs in coding, Math, Abacus");
  assert.equal(buildPublicDirectoryListings([{...candidate,status:"PENDING"}]).length,0);
  assert.equal(buildPublicDirectoryListings([{...candidate,category:{...candidate.category,isActive:false}}]).length,0);
  const [approved] = buildPublicDirectoryListings([candidate]);
  assert(matchesDirectorySearch(approved,"abacus classes"));
  assert(matchesDirectorySearch(approved,"coding classes"));
  const [updated] = buildPublicDirectoryListings([{...candidate,bio:"Academic programs in English"}]);
  assert(!matchesDirectorySearch(updated,"coding classes"));
  assert(matchesDirectorySearch(updated,"English tutoring"));
  assert(!updated.searchKeywords.includes("Islamic education"));
});

test("keywords never copy arbitrary prose, contact data, or inactive category", () => {
  const privateText = "Call 416-555-9876 or owner@example.invalid or https://example.invalid/privacy for information. No duct cleaning.";
  const result = row("Example Cleaning", "carpet-cleaning-services", "Carpet Cleaning & Upholstery Services", privateText, [{name:"Private inactive",slug:"taxi-services",isActive:false}]);
  assert(!matchesDirectorySearch(result,"duct cleaning"));
  assert(!matchesDirectorySearch(result,"taxi"));
  const data = JSON.stringify(result);
  for (const leak of ["416-555-9876","owner@example.invalid","https://example.invalid/privacy","private@example.invalid","private address","No duct cleaning","Private inactive"]) assert(!data.includes(leak), leak);
  assert(!Object.hasOwn(result,"bio"));
});

test("each category is searchable and the keywords have safe unique size bounds", () => {
  const known = ["car-detailing","car-mechanic","car-rental","carpet-cleaning-services","clothing-apparel","contractor","driving-instructor","electrician","epoxy-flooring","event-organizer","flooring","garage-door-repairs","hajj-operator","halal-meat-supplier","handyman","hijama-practitioner","home-renovation","hvac","insurance-broker","islamic-school-school","it-consultant","landscaper","marriage-officiant","medspa","notary-public","painter","pharmacist","plumber","quran-tutor","realtor","restaurant-catering","salon","tailor-alterations","taxi-services","web-developer"];
  for (const slug of known) {
    const keywords = buildSearchKeywords({ name: "Test", categories:[{name:slug,slug}] });
    assert(keywords.length >= 2, slug);
    assert(keywords.length <= 100, slug);
    assert.equal(keywords.length, new Set(keywords.map(word=>word.toLowerCase())).size, slug);
    assert(keywords.every(phrase => Buffer.byteLength(phrase)<=160),slug);
  }
});

test("acronyms are exact, ordinary partial words use prefixes without substring false positives", () => {
  const repair = row("Example Repair", "garage-door-repairs", "Garage Door Repairs", "Garage door repair");
  const academic = row("Example Academy", "islamic-school-school", "Islamic School / School", "academic programs");
  const ai = row("Example AI", "web-developer", "Web Developer", "AI-powered software development");
  const hvac = row("Example Cooling", "hvac", "HVAC", "Air conditioning");
  assert(!matchesDirectorySearch(repair,"AI"));
  assert(!matchesDirectorySearch(academic,"AC"));
  assert(matchesDirectorySearch(ai,"AI"));
  assert(matchesDirectorySearch(hvac,"AC"));
  assert(matchesDirectorySearch(repair,"gar rep"));
  assert(matchesDirectorySearch(ai,"soft dev"));
  assert(!matchesDirectorySearch(repair,"pair"));
});
