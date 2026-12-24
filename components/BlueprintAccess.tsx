"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Payment confirmation + entitlement check. Arrives either from
 * Stripe success_url (?session_id=) or the confirmation email
 * (?token=). Unpaid/cancelled sessions show no access.
 */
export default function BlueprintAccess() {
  const [state, setState] = useState<"checking" | "entitled" | "denied">("checking");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const query = params.get("token")
      ? `token=${encodeURIComponent(params.get("token") ?? "")}`
      : `session_id=${encodeURIComponent(params.get("session_id") ?? "")}`;
    fetch(`/api/blueprint-entitlement?${query}`)
      .then(async (res) => {
        const data = (await res.json()) as { entitled?: boolean; token?: string };
        if (res.ok && data.entitled) {
          if (data.token) {
            try {
              window.localStorage.setItem("mmd_blueprint_entitlement", data.token);
            } catch {
              /* private mode: email link still works */
            }
          }
          setState("entitled");
        } else {
          setState("denied");
        }
      })
      .catch(() => setState("denied"));
  }, []);

  if (state === "checking") return <p className="text-sm text-slate">Confirming your payment…</p>;
  if (state === "denied") {
    return (
      <div className="rounded-2xl border border-navy/10 bg-white p-6">
        <h2 className="font-display text-xl font-extrabold text-navy">No paid access found</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate">
          This link does not match a completed S$29 payment, so no report
          access was granted. If you cancelled or payment failed, nothing
          was charged for that attempt. The free Blueprint stays yours.
        </p>
        <Link href="/blueprint-report" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-navy px-6 py-3 text-sm font-bold text-white">
          Back to the report page
        </Link>
      </div>
    );
  }
  return (
    <div className="rounded-2xl border border-emerald-dark/30 bg-emerald-dark/5 p-6">
      <h2 className="font-display text-xl font-extrabold text-navy">Payment confirmed — access unlocked</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate">
        Your Freedom Blueprint Report access is active on this device and
        covers one annual refresh within 12 months. Keep the confirmation
        email link to return. Your exact figures stay on your device; the
        report is generated there.
      </p>
      <Link href="/tools/freedom-blueprint" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-navy px-6 py-3 text-sm font-bold text-white">
        Open my Blueprint
      </Link>
    </div>
  );
}
