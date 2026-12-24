import type { Metadata } from "next";
import SavedView from "@/components/gallery/SavedView";

export const metadata: Metadata = {
  title: "Saved Experiences",
  description: "Your personal moodboard of bookmarked concepts from RovaWare Motion.",
};

export default function SavedPage() {
  return <SavedView />;
}
