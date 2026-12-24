import { db } from "@/db";
import { projectRequests } from "@/db/schema";
import { getProjectBySlug } from "@/data/projects";
import { MOTION_FILTERS, SERVICES } from "@/data/config";

export const dynamic = "force-dynamic";

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const name = cleanStr(body?.name, 100);
    const email = cleanStr(body?.email, 160).toLowerCase();
    const brief = cleanStr(body?.brief, 4000);
    const serviceSlugOrTitle = cleanStr(body?.service, 80);
    const company = cleanStr(body?.company, 140) || null;
    const budget = cleanStr(body?.budget, 60) || null;
    const timeline = cleanStr(body?.timeline, 60) || null;
    const inspiration = cleanStr(body?.inspiration, 500) || null;
    const referenceSlug = cleanStr(body?.referenceSlug, 120) || null;

    const errors: Record<string, string> = {};
    if (name.length < 2) errors.name = "Please enter your name (at least 2 characters).";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "Please enter a valid email address.";
    if (brief.length < 20) errors.brief = "Please describe your project in at least 20 characters.";

    const matchedService = SERVICES.find(
      (s) => s.slug === serviceSlugOrTitle || s.title.toLowerCase() === serviceSlugOrTitle.toLowerCase()
    );
    const serviceTitle = matchedService ? matchedService.title : serviceSlugOrTitle || "Website Development";

    if (Object.keys(errors).length > 0) {
      return Response.json({ ok: false, errors }, { status: 400 });
    }

    const reference = referenceSlug && getProjectBySlug(referenceSlug) ? referenceSlug : null;
    const motionPrefs = Array.isArray(body?.motionPreferences)
      ? body.motionPreferences.filter((m: unknown): m is string => typeof m === "string" && (MOTION_FILTERS as readonly string[]).includes(m)).slice(0, 8)
      : [];

    const referenceCode = `RWM-${Date.now().toString(36).toUpperCase().slice(-5)}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;

    await db.insert(projectRequests).values({
      referenceCode,
      referenceSlug: reference,
      service: serviceTitle,
      name,
      email,
      company,
      budget,
      timeline,
      brief,
      inspiration,
      motionPreferences: motionPrefs,
    });

    return Response.json({
      ok: true,
      referenceCode,
      message: "Your project brief has been recorded. You can also send it directly to the RovaWare studio inbox below.",
      service: serviceTitle,
    });
  } catch {
    return Response.json(
      { ok: false, errors: { form: "We could not save your request right now. Please try again or email support@rovaware.com directly." } },
      { status: 500 }
    );
  }
}
