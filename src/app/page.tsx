import { Suspense } from "react";
import { FamilyHome } from "@/components/FamilyHome";

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center font-display text-lg text-[var(--ink-muted)]">
          Opening GharAana...
        </div>
      }
    >
      <FamilyHome />
    </Suspense>
  );
}
