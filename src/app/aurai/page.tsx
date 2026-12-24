import type { Metadata } from "next";
import AuraiHero from "@/components/aurai/AuraiHero";

export const metadata: Metadata = {
  title: "Aurai - Always-On Wellness Companion",
  description:
    "Aurai is your always-on wellness companion. Built by leading therapists, it brings you the care and clarity right when you need it.",
};

export default function AuraiPage() {
  return <AuraiHero />;
}
