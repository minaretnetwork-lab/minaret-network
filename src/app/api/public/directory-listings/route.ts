import { prisma } from "@/lib/prisma";
import { buildPublicDirectoryListings, publicDirectoryVersion, publicDirectoryWhere, publicDirectorySelect } from "@/lib/public-directory-listings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    const profiles = await prisma.professional.findMany({
      where: publicDirectoryWhere,
      select: publicDirectorySelect,
      orderBy: [{ businessName: "asc" }, { id: "asc" }],
    });
    return Response.json({ version: publicDirectoryVersion, listings: buildPublicDirectoryListings(profiles) }, { headers });
  } catch {
    return Response.json({ error: "Directory listings are temporarily unavailable." }, { status: 503, headers });
  }
}
