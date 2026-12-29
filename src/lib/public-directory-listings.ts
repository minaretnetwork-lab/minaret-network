import type { Prisma } from "@prisma/client";
import { buildSearchKeywords } from "./directory-search-keywords";
type PublicCategorySource = {
  name: string;
  slug: string;
  isActive: boolean;
};

type PublicDirectoryProfile = {
  id: string;
  status: string;
  businessName: string | null;
  profileSlug: string | null;
  website?: string | null;
  bio?: string | null;
  category: PublicCategorySource;
  categories: readonly PublicCategorySource[];
  user: { displayName: string | null; firstName: string | null; lastName: string | null } | null;
};

export const publicDirectoryVersion = 1;

export const publicDirectoryWhere = { status: "APPROVED", category: { isActive: true } } satisfies Prisma.ProfessionalWhereInput;

export const publicDirectorySelect = {
  id: true,
  status: true,
  businessName: true,
  profileSlug: true,
  bio: true,
  website: true,
  category: { select: { name: true, slug: true, isActive: true } },
  categories: {
    where: { isActive: true },
    select: { name: true, slug: true, isActive: true },
    orderBy: [{ name: "asc" }, { slug: "asc" }],
  },
  user: { select: { displayName: true, firstName: true, lastName: true } },
} satisfies Prisma.ProfessionalSelect;

const origin = "https://minaretnetwork.ca";
const segment = /^[a-z0-9][a-z0-9_-]*$/i;

// Expose only an ordinary HTTPS website, never phone, WhatsApp or account data.
const publicDnsName = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])$/i;
const privateSuffix = /(?:^|\.)(?:localhost|local|internal|lan|home|intranet|test|invalid|example|onion|arpa|alt)$/i;
const messagingDomain = /(?:^|\.)(?:wa\.me|whatsapp\.com|whatsapp\.net|m\.me|messenger\.com|t\.me|telegram\.me|signal\.me|viber\.com)$/i;

export function publicBusinessWebsite(value?: string | null): string | undefined {
  const raw = value?.trim();
  // No inferred schemes or unverified upgrades. Do not republish parameters
  // that might carry contact details, credentials, or access tokens.
  if (!raw || !/^https:\/\/[^/]/i.test(raw) || /[\s\p{Cc}\\?#]/u.test(raw)) return;
  try {
    const url = new URL(raw);
    const host = url.hostname;
    if (url.protocol !== "https:" || url.username || url.password || url.port ||
        host.length > 253 || !publicDnsName.test(host) || privateSuffix.test(host) || messagingDomain.test(host)) return;
    return url.href;
  } catch {
    return;
  }
}

export function buildPublicDirectoryListings(profiles: readonly PublicDirectoryProfile[]) {
  return profiles.flatMap((profile) => {
    if (profile.status !== "APPROVED" || !segment.test(profile.id)) return [];
    const category = profile.category;
    if (!category.isActive || !category.name.trim() || !segment.test(category.slug)) return [];

    // Keep the same name fallback order as the anonymous web directory card.
    const name = profile.businessName?.trim() || profile.user?.displayName?.trim()
      || [profile.user?.firstName?.trim(), profile.user?.lastName?.trim()].filter(Boolean).join(" ")
      || "Business";
    const profilePath = profile.profileSlug && segment.test(profile.profileSlug)
      ? `/professional/${profile.profileSlug}`
      : `/professionals/${profile.id}`;
    const categories: Array<{ name: string; slug: string }> = [];
    const seen = new Set<string>();
    for (const candidate of [category, ...profile.categories]) {
      const label = candidate.name.trim();
      if (candidate.isActive && label && segment.test(candidate.slug) && !seen.has(candidate.slug)) {
        seen.add(candidate.slug);
        categories.push({ name: label, slug: candidate.slug });
      }
    }
    const websiteUrl = publicBusinessWebsite(profile.website);
    return [{
      id: profile.id,
      name,
      category: category.name.trim(),
      categorySlug: category.slug,
      profileUrl: `${origin}${profilePath}`,
      categories,
      searchKeywords: buildSearchKeywords({ name, bio: profile.bio, categories }),
      ...(websiteUrl ? { websiteUrl } : {}),
    }];
  });
}
