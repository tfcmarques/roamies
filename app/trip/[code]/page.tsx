import type { Metadata } from "next";
import { Suspense } from "react";
import { Archie } from "@/components/brand/Archie";
import { TripScreen } from "./TripScreen";

// The link is the invitation, so keep it out of search engines.
export const metadata: Metadata = {
  title: "Your trip · Roamies",
  robots: { index: false, follow: false },
};

export default function TripPage({ params }: PageProps<"/trip/[code]">) {
  return (
    <Suspense
      fallback={
        <main className="flex justify-center py-10">
          <Archie mood="lead" className="w-28" />
        </main>
      }
    >
      {params.then(({ code }) => (
        <TripScreen code={code} />
      ))}
    </Suspense>
  );
}
