import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-rw flex min-h-[72vh] flex-col items-center justify-center py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-blue-600/30 bg-blue-600/10">
        <Compass className="h-8 w-8 text-gold" />
      </div>
      <p className="eyebrow mt-6 text-gold">Error 404</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-cream sm:text-5xl">This page drifted off-canvas.</h1>
      <p className="mt-3 max-w-md text-sm text-cream-muted">
        The page or concept you are looking for does not exist or may have been moved. Head back to explore our curated gallery.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/explore" className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-bold">
          <ArrowLeft className="h-3.5 w-3.5" /> Explore experiences
        </Link>
        <Link href="/" className="btn-ghost rounded-full px-6 py-3 text-xs font-semibold">Back to Home</Link>
      </div>
    </div>
  );
}
