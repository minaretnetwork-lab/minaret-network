import { createHash } from "node:crypto";
import { getPublicMapContact } from "./public-listing-contacts";

type ReviewedPin = {
  fingerprint: string;
  latitude: number;
  longitude: number;
  locality: string;
};

type PublicMapProfile = {
  id: string;
  businessName: string | null;
  businessAddress: string | null;
  profileSlug: string | null;
  status: string;
  phone?: string | null;
  whatsapp?: string | null;
  bio?: string | null;
  photoUrl?: string | null;
  category: { name: string };
};

const origin = "https://minaretnetwork.ca";

// Ship only the actual profile-listed photo, never an account-avatar fallback.
// Allow only Minaret's production public listing asset buckets, not arbitrary images.
function publicMapImage(value?: string | null) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.origin !== "https://osmlhdskgvigfprzpnrn.supabase.co" || url.username || url.password ||
        !/^\/storage\/v1\/object\/public\/professional-(?:photos|logos)\/(?:[a-z0-9_-]+\/)+[a-z0-9_.-]+\.(?:webp|png|jpe?g)$/i.test(url.pathname)) return;
    return url.origin + url.pathname;
  } catch {
    return;
  }
}

export function publicMapFingerprint(name: string, address: string) {
  const normalize = (value: string) => value.normalize("NFKC").trim().replace(/\s+/gu, " ").toLowerCase();
  return createHash("sha256").update(JSON.stringify([normalize(name), normalize(address)])).digest("hex");
}

export function buildPublicMapListings(
  profiles: readonly PublicMapProfile[],
  pins: Readonly<Record<string, ReviewedPin>> = reviewedMapPins,
) {
  return profiles.flatMap((profile) => {
    if (profile.status !== "APPROVED" || !Object.hasOwn(pins, profile.id)) return [];
    const pin = pins[profile.id];
    const name = profile.businessName?.trim();
    const address = profile.businessAddress?.trim();
    const category = profile.category.name.trim();
    if (!name || !address || !category || publicMapFingerprint(name, address) !== pin.fingerprint) return [];
    if (!Number.isFinite(pin.latitude) || Math.abs(pin.latitude) > 90
      || !Number.isFinite(pin.longitude) || Math.abs(pin.longitude) > 180
      || (pin.latitude === 0 && pin.longitude === 0)) return [];

    const profilePath = profile.profileSlug
      ? `/professional/${encodeURIComponent(profile.profileSlug)}`
      : `/professionals/${encodeURIComponent(profile.id)}`;
    const contact = getPublicMapContact(profile);
    const description = profile.bio?.trim();
    const imageUrl = publicMapImage(profile.photoUrl);
    return [{
      id: profile.id,
      name,
      category,
      latitude: pin.latitude,
      longitude: pin.longitude,
      profileUrl: `${origin}${profilePath}`,
      locality: pin.locality,
      ...(contact ? { contact } : {}),
      ...(description ? { description } : {}),
      ...(imageUrl ? { imageUrl } : {}),
      // Exact address already displayed on the same approved listing and verified against this pin.
      businessAddress: address,
    }];
  });
}

// Initial December 2026 review: only independently confirmed business locations.
// An address or business-name change disables the old pin until it is re-reviewed.
// No city centroids, service-area guesses, owner addresses, or contact details.
export const reviewedMapPins: Readonly<Record<string, ReviewedPin>> = {
  // Ghuman Real Estate Inc.: https://www.realtor.ca/agent/2045575/asad-ghuman-11775-bramalea-rd-201-brampton-ontario-l6r3z4 | City of Brampton Address Points
  "b00816aa-4e8a-46aa-a0a6-eb7bfbff046f": { fingerprint: "818548979b60648ca5ce58709958fedf1d837d5b69ae417db6340411ac916a46", latitude: 43.7719446, longitude: -79.7778489, locality: "Brampton" },
  // Affordable Car and Truck Rental: https://ww4.yorkmaps.ca/locateit/BusinessDirectory/georgina/all.html
  "91a9250f-424a-4685-aa48-93c10394eb78": { fingerprint: "c64d821879af16f763f7b6400af2af6e5f608d52bd969b323cafd14bbc292770", latitude: 44.304963, longitude: -79.362135, locality: "Sutton" },
  // Matchless Travels: https://www.matchlesstravels.ca/ | © OpenStreetMap contributors
  "e0fd135e7fde4cbea1d6ad50d": { fingerprint: "4e2fae8e3bed81828e1f211f840e91a54c782f35d350950db98e323cdebd4db6", latitude: 43.6013734, longitude: -79.7571664, locality: "Mississauga" },
  // Car Care Inc.: https://carcareexpress.ca/ | City of Toronto One Address Repository
  "61bb21623742408fb51a75d62": { fingerprint: "3ba0829c2ae7e2d250763984398e9c5c9cb66c1385e25de02bd84b93e32a8ea6", latitude: 43.7606394, longitude: -79.1954983, locality: "Scarborough" },
  // GMI Tile and Flooring: https://gmitileandflooring.com/contact/ | York Region Address Point dataset
  "32ba278082d74c0c8ac140646": { fingerprint: "d6bb9290a04486b68af08e7021399cbaf995d3bd3c59fce0907b80f170672fd4", latitude: 43.7854554, longitude: -79.5578268, locality: "Woodbridge" },
  // I.D.A. Bay Ridges Pharmacy: https://www.durham.ca/health-and-wellness/environment-and-your-health/nuclear-awareness/ | Natural Resources Canada Geolocation Service
  "2122d4aa-f9c7-4bb0-9625-860f0eb43315": { fingerprint: "ab038a24498210474c6c349beed74144a3b02fd6cf1a246485e4f39d4479a06c", latitude: 43.8336029, longitude: -79.0896551, locality: "Pickering" },
  // Ashti Catering: https://ww4.yorkmaps.ca/locateit/BusinessDirectory/Georgina/72/index.html
  "8d0412d460834a738a2df511d": { fingerprint: "745dcd9d25bb9cb18c660bcc3091c860ecece9778f61c73f4b4c360c7701ca75", latitude: 44.226833, longitude: -79.464747, locality: "Keswick" },
  // Realty Wealth Group Inc: https://www.realtor.ca/agent/2044156/hovig-tchaderian-1135-stellar-drive-unit-3-newmarket-ontario-l3y7b8 | York Region Address Point dataset
  "897cee84-626e-444c-8919-f8ed596189ca": { fingerprint: "e8a11589f4fe2afe386f589583b55c18dca9176a3b100bd43498096497cd156b", latitude: 44.0771154, longitude: -79.4314663, locality: "Newmarket" },
  // Best Brains Learning Center: https://bestbrains.com/ca-en/newmarket-yonge-davis | York Region Address Point dataset
  "645a47a1ff9b4a9cb6c606c9c": { fingerprint: "72d5a9ca15bd15676a9cb4f6e935241891214213344e0ec21f95611cad30796d", latitude: 44.0565436, longitude: -79.4710582, locality: "Newmarket" },
  // Canset: https://canset.ca/notary-public/ | York Region Address Point dataset
  "4ff70f26-6d50-4222-924e-8100f56b1e3a": { fingerprint: "914ad5c723973bd39ef0c5d6e3160641a24e48ec306cc241fee78b3af2a7a8c2", latitude: 43.8616818, longitude: -79.3859301, locality: "Richmond Hill" },
  // Afghan Halal Farm: https://afghanhalalfarm.com/?page_id=261 | York Region Address Point dataset
  "46ef4203e8f84af7b108af38c": { fingerprint: "f90f3d50cb2c1466afabbe515d2266f56aa75eee4a90444e98182f7a83d9caa2", latitude: 43.9635435, longitude: -79.6921889, locality: "Schomberg" },
  // Drive Master Academy: https://www.georginachamber.com/list/member/drive-master-academy-3288 | York Region Address Point dataset
  "925f895e0d4c43c89d2afac70": { fingerprint: "b832cd8e1570a50e8d7370ea372afb4446d865147392b3896a551f8541f2cbff", latitude: 44.243796, longitude: -79.4719298, locality: "Keswick" },
  // Soren Auto Car Wash and Detailing: https://likebia.com/business/soren-auto-detailing-and-repair-2/ | City of Toronto One Address Repository
  "71580267a7404b46bab821f2d": { fingerprint: "1c8d83e00f7b953ec485e20d32f8f3c4598da81a27b55e4baabb6861cd1f0c73", latitude: 43.7043639, longitude: -79.4756309, locality: "North York" },
  // AQJ Garage Door: https://www.provenexpert.com/en-us/aqj-garage-doors/ | City of Toronto One Address Repository
  "c85389ac062c44b4852abc52e": { fingerprint: "a73950a720ba222f3bc6dee88d10b7af3956cbbd946cd0c421a4e20ecaf11074", latitude: 43.740225, longitude: -79.3229558, locality: "North York" },

  // Explicitly approved published-address pins. These pinpoint the location shown
  // on Minaret, not a confirmed storefront or guarantee of walk-in availability.
  // LA Plus electrical: York Region Address Point dataset.
  "cda30332-3234-4588-92e6-ab1a07b97f82": { fingerprint: "4089adeda02af2a7a7213931e26164e29a59bddc3cb881f2ebcb5648abefb481", latitude: 44.2235862, longitude: -79.464246, locality: "Keswick" },
  // Nuvaro AI: York Region Address Point dataset.
  "6ccad23f-83a9-4e33-b3f4-c200f520d72b": { fingerprint: "e31233b3849b6d9e1852f5bc86c6ccb07a3266b0c60ffd825dc54c15f121fd22", latitude: 44.1265353, longitude: -79.4533507, locality: "East Gwillimbury" },
  // Friday Islamic School Georgina: York Region Address Point dataset.
  "a9e6ef53a023406e90d026d5e": { fingerprint: "605103d83c47adc04b8eda73943f61c3c3ddda6b99ed99d3e248707e0cc235d5", latitude: 44.1975192, longitude: -79.4576338, locality: "Keswick" },
  // K&K Plumbing Services: County of Simcoe Address Numbers layer (Bradford West Gwillimbury).
  "e063aa415cd245168974a04ed": { fingerprint: "310bcb4ad1ce7cc4cc330089f99f600197c0e25fdc22dd488f47288e5d0f041c", latitude: 44.1123411, longitude: -79.5882165, locality: "Bradford" },
  // NMA Engineering Group: York Region Address Point dataset.
  "cb413c9b-5414-4827-8174-90d310d607cc": { fingerprint: "4d8609927a6687f4d48b0021044a085f47407459929b8f596d60b985214ff80f", latitude: 44.1967084, longitude: -79.4547662, locality: "Georgina" },
  // Skinn Medspa and Salon: York Region Address Point dataset.
  "b6f142c02c64404e9d75d216f": { fingerprint: "61104353a54fa6d5320cdf50e79d79d5bede292f002d54104ca7081050ebe8f6", latitude: 44.3048724, longitude: -79.3767987, locality: "Sutton" },
  // Rahilas Kitchen: York Region Address Point dataset.
  "0c2d1216a4424ff58e65afa33": { fingerprint: "79fd44b46a0a1e09d19a77b4f59f932a2f19214cd0bf9d917d5023dfa45eba5d", latitude: 44.2211389, longitude: -79.450696, locality: "Keswick" },
  // Five Stars Heating and Cooling: York Region Address Point dataset.
  "ee2a07e7ec71461da0f60ba7d": { fingerprint: "9784c88396af9962dba83c6c95e199edf0aa1181711d6b791f84114d452b8ada", latitude: 43.858167, longitude: -79.5491302, locality: "Vaughan" },
  // Fatehme's Tailoring Services: York Region Address Point dataset.
  "57bdf6eb42bc40569b9f84429": { fingerprint: "02e502ec02f9f007ccfa7062407d4c183aedad914738d85926438f7d14feb061", latitude: 44.1269719, longitude: -79.4589908, locality: "East Gwillimbury" },
  // AK DRIVING SCHOOL: City of Toronto One Address Repository.
  "281521ab-b7e1-446c-a2ed-d0b1df5f7856": { fingerprint: "175afdbaded9ea00f34e7921f0a62c9b654c0f6bf77c873fcfc9d5420e24b0d3", latitude: 43.8162907, longitude: -79.2227222, locality: "Scarborough" },
  // Farma's Kitchen: corrected public listing address; York Region Address Point dataset.
  "58308eac-ffcc-459d-b573-287fc7b29d76": { fingerprint: "90832d2f89776f3b7dac3c62ae6a47002c93edecb11d6823dede74f34821f297", latitude: 44.2222318, longitude: -79.4622063, locality: "Keswick" },
  // Redfox Steam Clean: user-confirmed published business address; City of Burlington Address Points.
  "e081588f627c46d6af036024e": { fingerprint: "3eaa5c26daca60746e8bae409e64d660883cc22352fb0de2ff865cd8164e7fa9", latitude: 43.3717236, longitude: -79.7839482, locality: "Burlington" },
};
