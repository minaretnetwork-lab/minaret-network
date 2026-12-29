/**
 * Shared directory search vocabulary, generated at read time from approved listings.
 * No metadata migration, external enrichment, location inference, or copying prose,
 * phone numbers/URLs/account data into keywords. A category alias describes the
 * published category; narrower services require evidence in the public name/bio.
 */
type CategorySource = { name: string; slug: string; isActive?: boolean };
type KeywordSource = {
  name: string;
  bio?: string | null;
  categories: readonly CategorySource[];
};

const aliases: Readonly<Record<string, readonly string[]>> = {
  "car-detailing": ["auto detailing", "vehicle detailing", "car grooming"],
  "car-mechanic": ["auto repair", "vehicle repair", "automotive service", "mechanic shop"],
  "car-rental": ["rent a car", "vehicle rental", "auto rental", "rental vehicle"],
  "carpet-cleaning-services": ["carpet cleaning", "upholstery cleaning", "carpet cleaner", "rug cleaning"],
  "clothing-apparel": ["clothing store", "fashion", "garments", "clothes"],
  contractor: ["general contractor", "construction", "building contractor"],
  "driving-instructor": ["driving lessons", "driving school", "learn to drive", "driver training"],
  electrician: ["electrical contractor", "electrical services", "electrical work"],
  "epoxy-flooring": ["epoxy floor", "epoxy coating", "resin flooring"],
  "event-organizer": ["event planning", "event management", "event planner"],
  flooring: ["floor installation", "flooring contractor", "floor fitters"],
  "garage-door-repairs": ["garage door repair", "garage door service", "garage door technician"],
  "hajj-operator": ["hajj tour", "hajj travel", "hajj pilgrimage", "hajj packages"],
  "halal-meat-supplier": ["halal meat", "meat supplier", "halal meat supplier"],
  handyman: ["handy person", "handyman services", "home maintenance"],
  "hijama-practitioner": ["hijama", "cupping", "cupping therapy"],
  "home-renovation": ["home remodeling", "home remodelling", "house renovation", "renovation contractor"],
  hvac: ["heating ventilation air conditioning", "heating and cooling", "HVAC contractor"],
  "insurance-broker": ["insurance agent", "insurance advisor", "insurance adviser", "insurance quotes", "insurance policy"],
  // This combined category also includes secular schools/learning centres.
  "islamic-school-school": ["school", "education", "classes", "learning centre", "learning center"],
  "it-consultant": ["information technology consultant", "IT consulting", "technology consulting", "technical consultant"],
  landscaper: ["landscape services", "landscaping", "outdoor landscaping", "landscape contractor"],
  "marriage-officiant": ["marriage officiant", "wedding officiant", "marriage celebrant"],
  medspa: ["medical spa", "med spa", "aesthetic spa"],
  "notary-public": ["notary", "notarization", "notarisation", "notarial services", "notarize documents"],
  painter: ["painting services", "painting contractor", "house painter"],
  pharmacist: ["pharmacy", "drugstore", "pharmacist"],
  plumber: ["plumbing", "plumbing services", "plumbing contractor"],
  "quran-tutor": ["Quran lessons", "Quran teacher", "Koran tutor", "Quran classes", "Quran teaching"],
  realtor: ["real estate agent", "property agent", "real estate broker", "realty", "real estate"],
  "restaurant-catering": ["food service", "food catering", "caterer", "meal service"],
  salon: ["beauty salon", "salon services", "beauty services"],
  "tailor-alterations": ["tailoring", "alterations", "sewing", "clothing alterations", "seamstress"],
  "taxi-services": ["taxi", "cab", "passenger transportation", "car service"],
  "web-developer": ["website developer", "web development", "website development", "website design", "web design"],
};

type Rule = readonly [readonly string[], RegExp, readonly string[]];
const rules: readonly Rule[] = [
  [["taxi-services"], /\b(?:limo|limousine|chauffeurs?)\b/, ["limousine", "chauffeur service", "limo service"]],
  [["taxi-services"], /\bairport transfers?\b/, ["airport pickup", "airport drop off", "airport taxi", "airport transfer"]],
  [["taxi-services"], /\bcorporate transportation\b/, ["corporate transportation", "business travel"]],
  [["taxi-services"], /\b(?:concerts|sporting events|special events)\b/, ["event transportation", "concert transportation"]],
  [["hijama-practitioner"], /\bwet cupping\b/, ["wet cupping", "traditional hijama"]],
  [["hijama-practitioner"], /\bdry cupping\b/, ["dry cupping"]],
  [["hijama-practitioner"], /\bmoving cupping\b/, ["moving cupping"]],
  [["hijama-practitioner"], /\bmobile (?:in home )?(?:services|cupping)\b/, ["mobile cupping", "in-home cupping"]],
  [["car-rental"], /\btruck rental\b/, ["truck rental", "rent a truck"]],
  [["car-rental"], /\binsurance replacement\b/, ["insurance replacement rental", "replacement vehicle rental"]],
  [["halal-meat-supplier"], /\bwholesale\b/, ["wholesale halal meat", "bulk halal meat"]],
  [["driving-instructor"], /\bg1 g2 g preparation\b|\broad test\b/, ["road test preparation", "driving test"]],
  [["driving-instructor"], /\bg1 g2 g preparation\b/, ["G1 preparation", "G2 preparation", "G2 test", "G road test"]],
  [["driving-instructor"], /\bvehicle available for only road test\b/, ["road test car", "road test vehicle"]],
  [["driving-instructor"], /\b(?:anxieties of driving|anxiety)\b/, ["driving anxiety", "confidence driving"]],
  [["driving-instructor"], /\b(?:goal oriented|goal to overcome)\b/, ["personalized driving lessons"]],
  [["quran-tutor"], /\btajweed\b/, ["tajweed", "Quran recitation"]],
  [["quran-tutor"], /\bone to one\b|\b1 to 1\b/, ["one to one Quran lessons", "private Quran tutor"]],
  [["garage-door-repairs"], /\bgarage door opener installation\b/, ["garage door opener", "opener installation"]],
  [["garage-door-repairs"], /\bgarage door[^.]*\bsales\b/, ["garage door sales"]],
  [["restaurant-catering"], /\bpersian\b/, ["Persian food", "Iranian cuisine"]],
  [["restaurant-catering"], /\bmiddle eastern\b/, ["Middle Eastern food", "Middle Eastern catering"]],
  [["restaurant-catering"], /\b(?:tiffin|meal options)\b/, ["tiffin service", "prepared meals"]],
  [["restaurant-catering"], /\b(?:homemade|home based)\b/, ["home cooked food", "homemade meals"]],
  [["restaurant-catering"], /\bindian\b/, ["Indian food", "Indian cuisine"]],
  [["restaurant-catering"], /\bpakistani\b/, ["Pakistani food", "Pakistani cuisine"]],
  [["restaurant-catering"], /\bchinese cuisines?\b/, ["Chinese food", "Chinese cuisine"]],
  [["islamic-school-school"], /\bislamic school\b/, ["Islamic education", "Muslim school"]],
  [["islamic-school-school"], /\bfriday islamic school\b/, ["Friday school", "Islamic classes"]],
  [["islamic-school-school"], /\b(?:academic programs|academic foundation|learning center|learning centre)\b/, ["academic tutoring", "learning support", "after school learning"]],
  [["islamic-school-school"], /\bmath\b/, ["math tutoring", "mathematics lessons"]],
  [["islamic-school-school"], /\benglish\b/, ["English tutoring"]],
  [["islamic-school-school"], /\bcoding\b/, ["coding classes", "programming lessons"]],
  [["islamic-school-school"], /\babacus\b/, ["abacus classes"]],
  [["notary-public"], /\btravel consent letters?\b/, ["child travel consent", "travel authorization letter"]],
  [["notary-public"], /\baffidavits?\b/, ["affidavit"]],
  [["notary-public"], /\bstatutory declarations?\b/, ["statutory declaration"]],
  [["notary-public"], /\bcertified true copies\b/, ["certified copies", "true copy certification"]],
  [["notary-public"], /\bosap\b/, ["OSAP documents", "school documents"]],
  [["notary-public"], /\binvitation letters?\b/, ["invitation letter notarization"]],
  [["notary-public"], /\bpower of attorney\b/, ["power of attorney notarization", "POA"]],
  [["car-mechanic","car-detailing"], /\boil changes?\b/, ["oil change", "engine oil service"]],
  [["car-mechanic"], /\bsafety inspection\b/, ["vehicle safety inspection", "car safety certificate"]],
  [["car-mechanic"], /\bcollision centre\b/, ["collision repair", "auto body repair"]],
  [["car-mechanic"], /\btire centre\b/, ["tire shop", "tire service", "tyre service"]],
  [["car-detailing"], /\bhand wash\b|\bcar wash\b/, ["hand car wash", "car wash"]],
  [["car-detailing"], /\bspotless interior\b/, ["interior car detailing", "interior cleaning"]],
  [["car-detailing"], /\bhand polished exterior\b/, ["exterior polishing", "exterior car detailing"]],
  [["insurance-broker"], /\b(?:auto|car)(?: or home| home condo and tenant)? insurance\b/, ["car insurance", "auto insurance", "vehicle insurance"]],
  [["insurance-broker"], /\bhome(?: condo and tenant)? insurance\b/, ["home insurance", "house insurance"]],
  [["insurance-broker"], /\bcondo and tenant insurance\b|\bcondo insurance\b/, ["condo insurance"]],
  [["insurance-broker"], /\btenant insurance\b/, ["tenant insurance", "renters insurance"]],
  [["insurance-broker"], /\bbillyard insurance group\b/, ["Billyard Insurance Group", "BIG insurance"]],
  [["epoxy-flooring"], /\bgarage epoxy\b/, ["garage floor coating", "garage epoxy floors", "garage floor epoxy"]],
  [["epoxy-flooring"], /\bdecorative flakes\b/, ["epoxy flake flooring"]],
  [["epoxy-flooring"], /\bdiamond grinding\b/, ["diamond grinding", "concrete preparation"]],
  [["tailor-alterations"], /\bclothing repairs\b/, ["clothing repairs", "garment repair"]],
  [["tailor-alterations"], /\bcustom sewing\b/, ["custom sewing"]],
  [["tailor-alterations"], /\bresizing\b/, ["clothes resizing", "hemming alterations"]],
  [["tailor-alterations"], /\bcurtain sewing\b/, ["curtain sewing"]],
  [["hvac"], /\bair conditioning\b/, ["air conditioning", "AC service", "air conditioner"]],
  [["hvac"], /\bfurnaces?\b/, ["furnace", "furnace service"]],
  [["hvac"], /\brooftop unit\b/, ["rooftop HVAC unit", "RTU"]],
  [["hvac"], /\bheat pumps?\b/, ["heat pump"]],
  [["hvac"], /\bhot water tanks?\b/, ["water heater", "hot water tank"]],
  [["hvac"], /\btankless water heater\b/, ["tankless water heater"]],
  [["hvac"], /\bgas pipelines?\b/, ["gas piping", "gas lines"]],
  [["hvac"], /\bfireplace\b/, ["fireplace service"]],
  [["hvac"], /\bbbq\b/, ["BBQ service"]],
  [["realtor"], /\bresidential\b/, ["residential real estate", "home buying"]],
  [["realtor"], /\bcommercial\b/, ["commercial real estate", "commercial property"]],
  [["realtor"], /\binvestment property\b/, ["investment property", "real estate investment"]],
  [["flooring","home-renovation","contractor"], /\btiles?\b/, ["tile installation", "tiling"]],
  [["flooring"], /\bcountertops\b/, ["countertops"]],
  [["flooring"], /\bmosaic\b/, ["mosaic tile"]],
  [["flooring"], /\bstone\b/, ["stone flooring"]],
  [["flooring"], /\bwall panel\b/, ["wall panels"]],
  [["plumber"], /\bdrain cleaning\b/, ["drain cleaning", "clogged drain"]],
  [["plumber"], /\bbackflow prevention\b/, ["backflow prevention"]],
  [["plumber"], /\bvideo inspection\b/, ["drain camera inspection", "video inspection"]],
  [["plumber"], /\bemergency repairs\b/, ["emergency plumber", "emergency plumbing"]],
  [["plumber"], /\bnew installations\b/, ["plumbing installation"]],
  [["plumber"], /\bnew construction\b/, ["new construction plumbing"]],
  [["electrician"], /\bresidential\b/, ["residential electrician", "home electrical work"]],
  [["electrician"], /\bcommercial\b/, ["commercial electrician"]],
  [["electrician"], /\bindustrial\b/, ["industrial electrician"]],
  [["electrician"], /\bemergency electrical\b/, ["emergency electrician"]],
  [["electrician"], /\blighting upgrades\b/, ["lighting upgrades", "lighting installation"]],
  [["electrician"], /\bhome fit outs\b/, ["home electrical fit out"]],
  [["event-organizer"], /\beid bazaar\b/, ["Eid market", "Eid festival", "Eid shopping", "Eid bazaar"]],
  [["event-organizer","clothing-apparel"], /\b(?:vendors|small businesses)\b/, ["vendor events", "vendor market"]],
  [["contractor","home-renovation"], /\bengineering coordination\b/, ["engineering coordination"]],
  [["contractor","home-renovation"], /\bproject management\b/, ["construction project management"]],
  [["contractor","home-renovation"], /\bestimating\b/, ["construction estimating"]],
  [["contractor","home-renovation"], /\bconcrete formwork\b/, ["concrete formwork", "concrete construction"]],
  [["contractor","home-renovation"], /\bici construction\b/, ["ICI construction", "institutional commercial industrial construction"]],
  [["contractor","home-renovation"], /\bbathroom renovations?\b/, ["bathroom renovation", "bathroom remodel"]],
  [["contractor","home-renovation"], /\bshower renovations?\b/, ["shower renovation", "shower remodel"]],
  [["contractor","home-renovation"], /\bwaterproofing\b/, ["waterproofing"]],
  [["contractor","home-renovation"], /\bdemolition\b/, ["demolition"]],
  [["contractor","home-renovation"], /\bcement board\b/, ["cement board installation"]],
  [["contractor","home-renovation"], /\behr tiles\b/, ["EHR Tiles"]],
  [["web-developer","it-consultant"], /\bai powered software development\b|\bartificial intelligence\b/, ["AI software development", "artificial intelligence", "AI solutions"]],
  [["web-developer","it-consultant"], /\bsoftware development\b/, ["software developer", "custom software development"]],
  [["web-developer","it-consultant"], /\bbusiness automation\b/, ["business automation", "workflow automation"]],
  [["web-developer","it-consultant"], /\bdigital solutions\b/, ["digital solutions"]],
  [["landscaper"], /\binterlocking\b/, ["interlocking", "interlock paving", "pavers"]],
  [["landscaper"], /\blawn care\b/, ["lawn care", "lawn maintenance"]],
  [["carpet-cleaning-services"], /\bair ducts?\b/, ["duct cleaning", "air duct cleaning"]],
  [["carpet-cleaning-services"], /\bfurniture\b/, ["furniture cleaning", "sofa cleaning", "couch cleaning"]],
  [["carpet-cleaning-services"], /\bsteam clean\b/, ["steam cleaning"]],
  [["carpet-cleaning-services"], /\bred fox steam clean\b/, ["Red Fox Steam Clean"]],
  [["marriage-officiant"], /\bmarital workshops\b/, ["marriage workshops"]],
  [["marriage-officiant"], /\bcouples counseling\b/, ["couples counselling", "marriage counseling", "marriage counselling"]],
  [["marriage-officiant"], /\bmarriage sermons\b/, ["marriage sermons"]],
  [["clothing-apparel"], /\bthobes?\b/, ["thobe", "thobes", "men's Islamic clothing", "Arabic clothing"]],
  [["clothing-apparel"], /\byasha wear\b/, ["Yasha Wear"]],
];

export function searchTokens(text: string): string[] {
  return (text.normalize("NFKD").replace(/\p{M}/gu, "").toLocaleLowerCase("en-CA").match(/[\p{L}\p{N}]+/gu) ?? [])
    .map(term => ["plumber", "plumbers", "plumbing"].includes(term) ? "plumb" : term);
}

export function buildSearchKeywords(profile: KeywordSource): string[] {
  const active = profile.categories.filter(category => category.isActive !== false);
  const categorySlugs = new Set(active.map(category => category.slug));
  // Do not carry URL, email or phone strings through the text evidence pipeline.
  const text = `${profile.name} ${profile.bio?.slice(0, 20_000) ?? ""}`
    .replace(/https?:\/\/[^\s]+|www\.[^\s]+|[\w.+-]+@[\w.-]+\.[\w]+|\+?\d[\d ()-]{7,}\d/giu, " ");
  const normalized = text.normalize("NFKD").replace(/\p{M}/gu, "").toLocaleLowerCase("en-CA")
    .replace(/[^\p{L}\p{N}]+/gu, " ");
  const output: string[] = [];
  const seen = new Set<string>();
  const add = (phrase: string) => {
    const key = phrase.normalize("NFKC").trim().toLocaleLowerCase("en-CA");
    if (!key || key.length > 140 || /[\p{Cc}@]/u.test(key) || seen.has(key) || output.length >= 100) return;
    seen.add(key);
    output.push(phrase.trim());
  };
  for (const category of active) {
    add(category.name);
    for (const alias of aliases[category.slug] ?? []) add(alias);
  }
  for (const [slugs, pattern, words] of rules) {
    if (!slugs.some(slug => categorySlugs.has(slug))) continue;
    const match = pattern.exec(normalized);
    if (!match) continue;
    // Avoid common explicit negative descriptions (e.g. "no duct cleaning").
    const preceding = normalized.slice(Math.max(0, match.index - 64), match.index);
    if (/\b(?:no|not|never|without|don t|doesn t|do not|does not|cannot|can t)\s+(?:\w+\s+){0,3}$/.test(preceding)) continue;
    for (const word of words) add(word);
  }
  return output;
}

type SearchableDirectoryRow = {
  name: string;
  category: string;
  categorySlug: string;
  categories: readonly { name: string; slug: string }[];
  searchKeywords?: readonly string[];
};

const filler = new Set(["service","services","near","me","the","for","and","in","a","an","find"]);

const exactAcronyms = new Set(["ai", "ac", "it", "g1", "g2", "rtu", "poa", "ici", "osap", "hvac"]);
const tokenMatch = (needed: readonly string[], fields: readonly string[]) =>
  needed.every(term => fields.some(field => exactAcronyms.has(term) ? field === term : field.startsWith(term)));

export function matchesDirectoryName(row: SearchableDirectoryRow, query: string): boolean {
  const tokens = searchTokens(query);
  return tokens.length > 0 && tokenMatch(tokens, searchTokens(row.name));
}

/** Same all-meaningful-token matcher as the iOS app, including partial words. */
export function matchesDirectorySearch(row: SearchableDirectoryRow, query: string): boolean {
  const raw = searchTokens(query.slice(0, 300));
  if (!raw.length) return true;
  const name = searchTokens(row.name);
  if (tokenMatch(raw, name)) return true;
  const terms = raw.filter(term => !filler.has(term));
  const category = [row.category, row.categorySlug, ...row.categories.map(c => c.name), ...row.searchKeywords ?? []].flatMap(searchTokens);
  return terms.length > 0 && tokenMatch(terms, name.concat(category));
}
