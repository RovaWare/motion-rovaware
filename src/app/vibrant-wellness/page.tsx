import type { Metadata } from "next";
import VibrantWellnessHero from "@/components/vibrant-wellness/VibrantWellnessHero";

export const metadata: Metadata = {
  title: "Vibrant Wellness — Heal Your Body Naturally",
  description: "Holistic wellness. Transformative results. Begin your path to natural wellness.",
};

export default function VibrantWellnessPage() {
  return <VibrantWellnessHero />;
}
