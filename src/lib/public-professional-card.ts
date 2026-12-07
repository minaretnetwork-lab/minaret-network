import type { ProfessionalWithRelations } from "@/types";
import { publicBusinessWebsite } from "./public-directory-listings";
import { getPublicListingContact } from "./public-listing-contacts";

/** The only listing data an anonymous directory card is allowed to serialize. */
export function buildPublicProfessionalCard(professional: ProfessionalWithRelations) {
  const approved = professional.status === "APPROVED";
  return {
    id: professional.id,
    businessName: professional.businessName,
    bio: professional.bio,
    yearsOfExperience: professional.yearsOfExperience,
    businessAddress: professional.businessAddress,
    acceptsWalkIns: professional.acceptsWalkIns,
    photoUrl: professional.photoUrl,
    isUnclaimed: professional.isAdminCreated && !professional.claimedByUserId,
    isFeatured: professional.isFeatured,
    isSponsored: professional.isSponsored,
    fallbackDistanceKm: professional.fallbackDistanceKm,
    user: professional.user ? {
      firstName: professional.user.firstName,
      lastName: professional.user.lastName,
      displayName: professional.user.displayName,
      avatarUrl: professional.user.avatarUrl,
    } : null,
    mosque: professional.mosque && { name: professional.mosque.name, slug: professional.mosque.slug },
    category: professional.category,
    categories: professional.categories,
    serviceAreas: professional.serviceAreas.map(({ name }) => ({ name })),
    badges: professional.badges.map(({ id, type }) => ({ id, type })),
    recommendations: professional.recommendations
      .filter(({ status }) => status === "APPROVED")
      .map(({ status, rating }) => ({ status, rating })),
    contact: getPublicListingContact(professional),
    website: approved ? publicBusinessWebsite(professional.website) : undefined,
  };
}

export type PublicProfessionalCard = ReturnType<typeof buildPublicProfessionalCard>;
