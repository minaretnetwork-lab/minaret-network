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
  category: PublicCategorySource;
  categories: readonly PublicCategorySource[];
  user: { displayName: string | null; firstName: string | null; lastName: string | null } | null;
};

export const publicDirectoryVersion = 1;

const origin = "https://minaretnetwork.ca";
const segment = /^[a-z0-9][a-z0-9_-]*$/i;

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
    return [{
      id: profile.id,
      name,
      category: category.name.trim(),
      categorySlug: category.slug,
      profileUrl: `${origin}${profilePath}`,
      categories,
    }];
  });
}
