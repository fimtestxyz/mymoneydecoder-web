"use client";

import { useState } from "react";

/** Starts Stripe Checkout (S$29 SGD total, no GST charged). */
export default function BlueprintCheckoutButton() {
  const [state, setState] = useState<"idle" | "starting" | "error">("idle");
  const [message, setMessage] = useState("");

  async function start() {
    setState("starting");
    setMessage("");
    try {
      const res = await fetch("/api/blueprint-checkout", { method: "POST" });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? "Checkout unavailable.");
      window.location.href = data.url;
    } catch (err) {
      setState("error");
      setMessage(err instanceof Error ? err.message : "Checkout unavailable.");
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={start}
        disabled={state === "starting"}
        className="mt-5 min-h-11 w-full rounded-full bg-navy px-6 py-3 text-sm font-bold text-white hover:bg-emerald-dark disabled:cursor-wait disabled:opacity-60"
      >
        {state === "starting" ? "Opening Stripe Checkout…" : "Buy the report — S$29 total"}
      </button>
      <p className="mt-2 text-xs leading-relaxed text-slate">
        You review the report name, S$29 price and S$29 total payable on
        Stripe Checkout before paying. No GST is charged. Payment details
        go to Stripe, not to us.
      </p>
      {state === "error" ? (
        <p role="alert" className="mt-2 text-xs font-semibold text-red-700">
          {message}
        </p>
      ) : null}
    </div>
  );
}
