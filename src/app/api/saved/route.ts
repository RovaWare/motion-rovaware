import { db } from "@/db";
import { savedExperiences } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getProjectBySlug } from "@/data/projects";

export const dynamic = "force-dynamic";

function getSessionId(request: Request): string {
  const raw = request.headers.get("x-motion-session") || "";
  return raw.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64) || "anonymous-guest";
}

export async function GET(request: Request) {
  const sessionId = getSessionId(request);
  try {
    const rows = await db.select({ slug: savedExperiences.slug }).from(savedExperiences).where(eq(savedExperiences.sessionId, sessionId));
    return Response.json({ ok: true, slugs: rows.map((r) => r.slug) });
  } catch {
    return Response.json({ ok: false, slugs: [] }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const sessionId = getSessionId(request);
  try {
    const body = await request.json();

    // Bulk merge used on first mount to sync localStorage saves into Postgres
    if (Array.isArray(body?.mergeSlugs)) {
      const valid = (body.mergeSlugs as unknown[])
        .filter((s): s is string => typeof s === "string" && Boolean(getProjectBySlug(s)))
        .slice(0, 100);
      for (const slug of valid) {
        await db.insert(savedExperiences).values({ sessionId, slug }).onConflictDoNothing();
      }
    } else if (typeof body?.slug === "string" && getProjectBySlug(body.slug)) {
      const slug = body.slug;
      const existing = await db
        .select({ id: savedExperiences.id })
        .from(savedExperiences)
        .where(and(eq(savedExperiences.sessionId, sessionId), eq(savedExperiences.slug, slug)))
        .limit(1);

      if (existing.length > 0) {
        await db.delete(savedExperiences).where(and(eq(savedExperiences.sessionId, sessionId), eq(savedExperiences.slug, slug)));
      } else {
        await db.insert(savedExperiences).values({ sessionId, slug }).onConflictDoNothing();
      }
    }

    const rows = await db.select({ slug: savedExperiences.slug }).from(savedExperiences).where(eq(savedExperiences.sessionId, sessionId));
    return Response.json({ ok: true, slugs: rows.map((r) => r.slug) });
  } catch {
    return Response.json({ ok: false, slugs: [] }, { status: 500 });
  }
}
