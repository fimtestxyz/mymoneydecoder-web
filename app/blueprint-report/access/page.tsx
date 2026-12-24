import BlueprintAccess from "@/components/BlueprintAccess";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Freedom Blueprint Report — Payment Confirmation",
  description: "Confirm your Freedom Blueprint Report payment and open your report access.",
  path: "/blueprint-report/access",
});

export default function BlueprintAccessPage() {
  return (
    <div className="mx-auto max-w-[760px] px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
        Freedom Blueprint Report
      </p>
      <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy">
        Your report access
      </h1>
      <div className="mt-8">
        <BlueprintAccess />
      </div>
    </div>
  );
}
