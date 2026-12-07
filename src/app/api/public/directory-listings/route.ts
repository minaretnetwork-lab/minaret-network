import { prisma } from "@/lib/prisma";
import { buildPublicDirectoryListings, publicDirectoryVersion } from "@/lib/public-directory-listings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    const profiles = await prisma.professional.findMany({
      where: { status: "APPROVED", category: { isActive: true } },
      select: {
        id: true,
        status: true,
        businessName: true,
        profileSlug: true,
        website: true,
        category: { select: { name: true, slug: true, isActive: true } },
        categories: {
          where: { isActive: true },
          select: { name: true, slug: true, isActive: true },
          orderBy: [{ name: "asc" }, { slug: "asc" }],
        },
        user: { select: { displayName: true, firstName: true, lastName: true } },
      },
      orderBy: [{ businessName: "asc" }, { id: "asc" }],
    });
    return Response.json({ version: publicDirectoryVersion, listings: buildPublicDirectoryListings(profiles) }, { headers });
  } catch {
    return Response.json({ error: "Directory listings are temporarily unavailable." }, { status: 503, headers });
  }
}
