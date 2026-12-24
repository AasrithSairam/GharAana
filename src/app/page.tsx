import { Suspense } from "react";
import { FamilyDashboard } from "@/components/FamilyDashboard";

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-[#8C7A6B]">
          Loading GharAana...
        </div>
      }
    >
      <FamilyDashboard />
    </Suspense>
  );
}
