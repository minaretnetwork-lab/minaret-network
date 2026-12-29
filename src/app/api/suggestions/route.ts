import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildPublicDirectoryListings, publicDirectoryWhere, publicDirectorySelect } from "@/lib/public-directory-listings";
import { matchesDirectorySearch, matchesDirectoryName } from "@/lib/directory-search-keywords";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim().slice(0, 300);
  const type = searchParams.get("type"); // "location" | null (default = keyword)

  if (q.length < 2) return NextResponse.json([]);

  // Location suggestions — service area names
  if (type === "location") {
    const areas = await prisma.serviceArea.findMany({
      where: { name: { contains: q, mode: "insensitive" } },
      select: { name: true, slug: true },
      take: 8,
      orderBy: { name: "asc" },
    });
    return NextResponse.json(
      areas.map((a) => ({ label: a.name, type: "area", slug: a.slug }))
    );
  }

  // Keyword suggestions — categories + professionals
  const [categories, professionals] = await Promise.all([
    prisma.category.findMany({
      where: {
        isActive: true,
        name: { contains: q, mode: "insensitive" },
      },
      select: { name: true, slug: true, icon: true },
      take: 5,
      orderBy: { name: "asc" },
    }),
    prisma.professional.findMany({
      where: publicDirectoryWhere,
      select: publicDirectorySelect,
      orderBy: [{ businessName: "asc" }, { id: "asc" }],
    }),
  ]);

  const matchingProfessionals = buildPublicDirectoryListings(professionals)
    .filter(row => matchesDirectorySearch(row, q))
    .sort((a, b) => Number(matchesDirectoryName(b, q)) - Number(matchesDirectoryName(a, q))
      || a.name.localeCompare(b.name) || a.id.localeCompare(b.id))
    .slice(0, 4);

  type Suggestion = { label: string; type: "category" | "professional"; slug?: string };
  const suggestions: Suggestion[] = [
    ...categories.map((c) => ({
      label: c.name,
      type: "category" as const,
      slug: c.slug,
    })),
    ...matchingProfessionals.map((p) => ({
      label: p.name,
      type: "professional" as const,
      slug: p.id,
    })),
  ];

  const seen = new Set<string>();
  return NextResponse.json(
    suggestions.filter((s) => {
      if (seen.has(s.label)) return false;
      seen.add(s.label);
      return true;
    })
  );
}
