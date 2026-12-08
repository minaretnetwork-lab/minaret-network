import { prisma } from "@/lib/prisma";
import { buildPublicMapListings, reviewedMapPins } from "@/lib/public-map-listings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    const profiles = await prisma.professional.findMany({
      where: {
        id: { in: Object.keys(reviewedMapPins) },
        status: "APPROVED",
        category: { isActive: true },
      },
      select: {
        id: true,
        businessName: true,
        businessAddress: true,
        profileSlug: true,
        status: true,
        phone: true,
        whatsapp: true,
        bio: true,
        photoUrl: true,
        category: { select: { name: true } },
      },
      orderBy: [{ businessName: "asc" }, { id: "asc" }],
    });

    return Response.json({ listings: buildPublicMapListings(profiles) }, { headers });
  } catch {
    // Do not disclose database internals or imply an empty directory on failure.
    return Response.json({ error: "Map listings are temporarily unavailable." }, { status: 503, headers });
  }
}
